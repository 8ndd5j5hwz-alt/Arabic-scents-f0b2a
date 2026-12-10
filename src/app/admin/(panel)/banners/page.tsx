import Link from "next/link";
import { asc } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { Badge, Flash, PageTitle, Table, btn } from "@/components/admin/ui";

export const metadata = { title: "Banners" };
const PLACES: Record<string, string> = {
  announcement: "Announcement bar (top of every page)",
  hero: "Homepage hero (title, CTA, hero video)",
  campaign: "Full-screen campaign film",
  gift: "Gift experience section",
};

export default async function Banners({ searchParams }: { searchParams: Promise<{ ok?: string; err?: string }> }) {
  await requireRole(["editor", "admin"]);
  const sp = await searchParams;
  const db = await getDb();
  const rows = await db.select().from(schema.banners).orderBy(asc(schema.banners.placement), asc(schema.banners.sortOrder));
  return (
    <>
      <PageTitle
        title="Banners & videos"
        sub="Upload the hero film, campaign film and imagery here. Until a real film is uploaded the site shows a clearly-labelled procedural scene."
        action={<Link href="/admin/banners/new" className={btn}>New banner</Link>}
      />
      <Flash ok={sp.ok} err={sp.err} />
      <Table head={["Placement", "Title", "Media", "Status"]}>
        {rows.map((b) => (
          <tr key={b.id}>
            <td className="px-4 py-3">
              <Link className="link-luxe" href={`/admin/banners/${b.id}`}>{PLACES[b.placement] ?? b.placement}</Link>
            </td>
            <td className="px-4 py-3 text-ivory-dim">{b.titleEn || b.bodyEn.slice(0, 60)}</td>
            <td className="space-x-1 px-4 py-3">
              {b.videoMp4 || b.videoWebm ? <Badge tone="ok">video</Badge> : <Badge>no video</Badge>}
              {b.imageUrl && <Badge tone="ok">image</Badge>}
            </td>
            <td className="px-4 py-3">{b.isActive ? <Badge tone="gold">live</Badge> : <Badge tone="bad">off</Badge>}</td>
          </tr>
        ))}
      </Table>
    </>
  );
}
