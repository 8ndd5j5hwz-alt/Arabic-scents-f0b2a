import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";

/**
 * File storage for admin uploads (images, .glb 3D models, MP4/WebM videos).
 * - Supabase Storage when SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY are set (required on Vercel / serverless).
 * - Otherwise local disk under /public/uploads (development / single VPS).
 */
const ALLOWED: Record<string, string[]> = {
  image: ["image/jpeg", "image/png", "image/webp", "image/avif"],
  model: ["model/gltf-binary", "application/octet-stream"],
  video: ["video/mp4", "video/webm"],
};
const LIMITS: Record<string, number> = { image: 8, model: 40, video: 60 }; // MB

export async function saveUpload(file: File, kind: "image" | "model" | "video", folder: string) {
  if (!file || file.size === 0) throw new Error("No file");
  const ext = (file.name.split(".").pop() ?? "").toLowerCase().replace(/[^a-z0-9]/g, "");
  const okType = ALLOWED[kind].includes(file.type) || (kind === "model" && ext === "glb");
  if (!okType) throw new Error(`Unsupported file type for ${kind}: ${file.type || ext}`);
  if (kind === "model" && ext !== "glb") throw new Error("3D models must be .glb files");
  if (file.size > LIMITS[kind] * 1024 * 1024) throw new Error(`File too large (max ${LIMITS[kind]} MB)`);

  const safeFolder = folder.replace(/[^a-z0-9/_-]/gi, "").slice(0, 60) || "misc";
  const name = `${Date.now()}-${crypto.randomBytes(4).toString("hex")}.${ext}`;
  const key = `${safeFolder}/${name}`;
  const bytes = Buffer.from(await file.arrayBuffer());

  const url = process.env.SUPABASE_URL;
  const sk = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (url && sk) {
    const bucket = process.env.SUPABASE_BUCKET ?? "media";
    const res = await fetch(`${url}/storage/v1/object/${bucket}/${key}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${sk}`, "Content-Type": file.type || "application/octet-stream", "x-upsert": "false" },
      body: bytes,
    });
    if (!res.ok) throw new Error(`Upload failed: ${res.status} ${await res.text()}`);
    return `${url}/storage/v1/object/public/${bucket}/${key}`;
  }
  const dir = path.join(process.cwd(), "public", "uploads", safeFolder);
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, name), bytes);
  return `/uploads/${key}`;
}
