"use client";

import * as THREE from "three";
import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { MeshTransmissionMaterial, useTexture } from "@react-three/drei";
import type { BottleStyle } from "@/lib/db/schema";

export type Quality = "high" | "low";

/** The ARABIC SCENTS house flacon, as drawn in the brand mark (guide §01). */
export const HOUSE_BOTTLE: BottleStyle = {
  shape: "house",
  liquid: "#b86a1c",
  glassTint: "#fbf6ec",
  cap: "crown",
  metal: "#c9a96a",
  fill: 0.8,
};

const BEVEL = 0.045;

function roundedRect(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}
function chamferRect(w: number, h: number, c: number) {
  const s = new THREE.Shape();
  const x = w / 2;
  const y = h / 2;
  s.moveTo(-x + c, -y);
  s.lineTo(x - c, -y);
  s.lineTo(x, -y + c);
  s.lineTo(x, y - c);
  s.lineTo(x - c, y);
  s.lineTo(-x + c, y);
  s.lineTo(-x, y - c);
  s.lineTo(-x, -y + c);
  s.closePath();
  return s;
}
function star8(r: number, inner = 0.76) {
  const s = new THREE.Shape();
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + Math.PI / 16;
    const rr = i % 2 === 0 ? r : r * inner;
    const p = [Math.cos(a) * rr, Math.sin(a) * rr] as const;
    if (i === 0) s.moveTo(...p);
    else s.lineTo(...p);
  }
  s.closePath();
  return s;
}
/** Crown cap silhouette traced from the brand mark: a peaked pentagon. */
function crownShape(w: number, h: number) {
  const s = new THREE.Shape();
  s.moveTo(-0.31 * w, 0);
  s.lineTo(0.31 * w, 0);
  s.lineTo(0.43 * w, 0.6 * h);
  s.lineTo(0, h);
  s.lineTo(-0.43 * w, 0.6 * h);
  s.closePath();
  return s;
}

type Dims = { w: number; h: number; d: number; shape: THREE.Shape; inner: THREE.Shape };
function bodyDims(shape: BottleStyle["shape"]): Dims {
  switch (shape) {
    case "house":
      return { w: 1, h: 1, d: 0.42, shape: roundedRect(1, 1, 0.24), inner: roundedRect(0.86, 0.86, 0.2) };
    case "tall":
      return { w: 0.72, h: 1.3, d: 0.46, shape: roundedRect(0.72, 1.3, 0.07), inner: roundedRect(0.6, 1.18, 0.05) };
    case "flask":
      return { w: 1.05, h: 0.86, d: 0.3, shape: roundedRect(1.05, 0.86, 0.4), inner: roundedRect(0.92, 0.74, 0.34) };
    case "round":
      return { w: 1, h: 1, d: 0.5, shape: roundedRect(1, 1, 0.48), inner: roundedRect(0.86, 0.86, 0.42) };
    default:
      return { w: 0.96, h: 1.06, d: 0.5, shape: chamferRect(0.96, 1.06, 0.22), inner: chamferRect(0.84, 0.94, 0.19) };
  }
}

function extrude(shape: THREE.Shape, depth: number, bevel = BEVEL, segs = 6) {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel * 0.9,
    bevelSegments: segs,
    curveSegments: 28,
  });
  g.center();
  g.computeVertexNormals();
  return g;
}

export function Bottle({
  style,
  quality,
  engraving = style.shape === "house",
  plaque,
  liquidLevel = style.fill,
}: {
  style: BottleStyle;
  quality: Quality;
  engraving?: boolean;
  plaque?: { title: string; sub?: string } | null;
  liquidLevel?: number;
}) {
  const dims = useMemo(() => bodyDims(style.shape), [style.shape]);
  const bodyGeo = useMemo(() => extrude(dims.shape, dims.d), [dims]);
  const liquidGeo = useMemo(() => extrude(dims.inner, dims.d * 0.7, 0.02, 3), [dims]);
  const capGeo = useMemo(() => {
    switch (style.cap) {
      case "crown":
        return extrude(crownShape(0.5, 0.27), 0.24, 0.02, 3);
      case "star":
        return extrude(star8(0.2), 0.2, 0.02, 3);
      case "dome": {
        const g = new THREE.SphereGeometry(0.19, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2);
        return g;
      }
      default: {
        const g = new THREE.OctahedronGeometry(0.2, 0);
        g.scale(1, 1.25, 0.8);
        return g;
      }
    }
  }, [style.cap]);

  const [pattern, crown] = useTexture(["/assets/3d/house-pattern-alpha.png", "/assets/3d/crown-alpha.png"]);
  const plaqueTex = usePlaqueTexture(plaque);

  // Clipping plane keeps the liquid level horizontal in world space as the bottle turns.
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, -1, 0), 0), []);
  const liquidRef = useRef<THREE.Mesh>(null);
  const tmp = useMemo(() => new THREE.Vector3(), []);
  const innerH = style.shape === "house" ? 0.86 : dims.h - 0.12;
  useFrame(() => {
    if (!liquidRef.current) return;
    liquidRef.current.getWorldPosition(tmp);
    const scale = liquidRef.current.matrixWorld.getMaxScaleOnAxis();
    plane.constant = tmp.y + (-innerH / 2 + innerH * liquidLevel) * scale;
  });

  const gold = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(style.metal).multiplyScalar(1.05),
        metalness: 1,
        roughness: 0.24,
        clearcoat: 0.6,
        clearcoatRoughness: 0.15,
        envMapIntensity: 1.4,
      }),
    [style.metal],
  );
  useEffect(() => () => gold.dispose(), [gold]);

  const bodyY = dims.h / 2 + BEVEL;
  const neckY = dims.h + BEVEL * 2;
  const capY = neckY + 0.15;

  return (
    <group>
      {/* Glass body */}
      <mesh geometry={bodyGeo} position={[0, bodyY, 0]} renderOrder={2}>
        {quality === "high" ? (
          <MeshTransmissionMaterial
            transmission={1}
            thickness={0.42}
            roughness={0.03}
            ior={1.46}
            chromaticAberration={0.035}
            anisotropicBlur={0.12}
            distortion={0.04}
            distortionScale={0.3}
            temporalDistortion={0}
            samples={6}
            resolution={512}
            backside={false}
            color={style.glassTint}
            attenuationColor="#fff4e0"
            attenuationDistance={2.5}
            envMapIntensity={1.2}
          />
        ) : (
          <meshPhysicalMaterial
            transmission={1}
            thickness={0.4}
            roughness={0.06}
            ior={1.46}
            color={style.glassTint}
            envMapIntensity={1.3}
            transparent
            opacity={1}
          />
        )}
      </mesh>

      {/* Amber liquid */}
      <mesh ref={liquidRef} geometry={liquidGeo} position={[0, bodyY + (style.shape === "house" ? 0 : -0.01), 0]} renderOrder={1}>
        <meshPhysicalMaterial
          color={style.liquid}
          roughness={0.08}
          transmission={quality === "high" ? 0.55 : 0}
          thickness={0.3}
          ior={1.36}
          attenuationColor={style.liquid}
          attenuationDistance={0.6}
          emissive={style.liquid}
          emissiveIntensity={0.12}
          clippingPlanes={[plane]}
          side={THREE.DoubleSide}
          transparent={quality !== "high"}
          opacity={quality === "high" ? 1 : 0.92}
        />
      </mesh>

      {/* Engraved mashrabiya / eight-point star from the brand mark, front & back */}
      {engraving &&
        [1, -1].map((side) => (
          <mesh key={side} position={[0, bodyY, side * (dims.d / 2 + BEVEL + 0.002)]} rotation={[0, side === 1 ? 0 : Math.PI, 0]} renderOrder={3}>
            <planeGeometry args={[dims.w * 1.005, dims.h * 1.005]} />
            <meshStandardMaterial color="#e3cf9f" metalness={0.85} roughness={0.32} emissive="#6b5126" emissiveIntensity={0.55} alphaMap={pattern} transparent alphaTest={0.35} envMapIntensity={1.6} depthWrite={false} />
          </mesh>
        ))}

      {/* Label plaque for illustrative product bottles */}
      {plaqueTex && (
        <mesh position={[0, bodyY - dims.h * 0.08, dims.d / 2 + BEVEL + 0.003]} renderOrder={3}>
          <planeGeometry args={[Math.min(0.62, dims.w * 0.7), Math.min(0.62, dims.w * 0.7) * 0.5]} />
          <meshStandardMaterial map={plaqueTex} transparent metalness={0.3} roughness={0.35} />
        </mesh>
      )}

      {/* Neck & gold collar */}
      <mesh position={[0, neckY + 0.04, 0]}>
        <cylinderGeometry args={[0.1, 0.11, 0.1, 24]} />
        <meshPhysicalMaterial transmission={quality === "high" ? 1 : 0.9} roughness={0.05} thickness={0.1} color={style.glassTint} transparent />
      </mesh>
      <mesh position={[0, neckY + 0.11, 0]} material={gold}>
        <cylinderGeometry args={[0.135, 0.135, 0.05, 8]} />
      </mesh>

      {/* Cap */}
      <group position={[0, capY, 0]}>
        {style.cap === "crown" ? (
          <>
            <mesh geometry={capGeo} material={gold} position={[0, 0.135, 0]} />
            {[1, -1].map((side) => (
              <mesh key={side} position={[0, 0.135, side * (0.12 + 0.021)]} rotation={[0, side === 1 ? 0 : Math.PI, 0]}>
                <planeGeometry args={[0.52, 0.26]} />
                <meshStandardMaterial color="#2a1d0f" metalness={0.6} roughness={0.5} alphaMap={crown} transparent alphaTest={0.4} depthWrite={false} />
              </mesh>
            ))}
          </>
        ) : style.cap === "star" ? (
          <mesh geometry={capGeo} material={gold} position={[0, 0.2, 0]} rotation={[Math.PI / 2, 0, 0]} />
        ) : style.cap === "dome" ? (
          <mesh geometry={capGeo} material={gold} position={[0, 0.02, 0]} />
        ) : (
          <mesh geometry={capGeo} material={gold} position={[0, 0.24, 0]} />
        )}
      </group>
    </group>
  );
}

/** Total height of the flacon (body bottom at y = 0). */
export function bottleHeight(style: BottleStyle) {
  return bodyDims(style.shape).h + BEVEL * 2 + 0.45;
}

function usePlaqueTexture(plaque?: { title: string; sub?: string } | null) {
  return useMemo(() => {
    if (!plaque || typeof document === "undefined") return null;
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 512;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#0b0908";
    ctx.fillRect(0, 0, 1024, 512);
    ctx.strokeStyle = "#b89a62";
    ctx.lineWidth = 6;
    ctx.strokeRect(22, 22, 980, 468);
    ctx.lineWidth = 2;
    ctx.strokeRect(40, 40, 944, 432);
    const css = getComputedStyle(document.documentElement);
    const serif = css.getPropertyValue("--font-cormorant") || "serif";
    const ar = /[؀-ۿ]/.test(plaque.title);
    ctx.fillStyle = "#d6c19a";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    let size = 120;
    ctx.font = `${size}px ${ar ? css.getPropertyValue("--font-amiri") || "serif" : serif}`;
    while (ctx.measureText(plaque.title).width > 860 && size > 40) {
      size -= 6;
      ctx.font = `${size}px ${ar ? css.getPropertyValue("--font-amiri") || "serif" : serif}`;
    }
    ctx.fillText(ar ? plaque.title : plaque.title.toUpperCase(), 512, plaque.sub ? 220 : 256);
    if (plaque.sub) {
      ctx.font = `44px ${serif}`;
      ctx.fillStyle = "#b89a62";
      ctx.fillText(plaque.sub.toUpperCase().split("").join(" "), 512, 350);
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }, [plaque]);
}

export type ProgressRef = MutableRefObject<number>;
