import Link from "next/link";
import { asc } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { dateFmt } from "@/lib/format";
import { Badge, PageTitle, Table } from "@/components/admin/ui";

export const metadata = { title: "Editorial" };

export default async function Content() {
  await requireRole(["editor", "admin"]);
  const db = await getDb();
  const rows = await db.select().from(schema.contentBlocks).orderBy(asc(schema.contentBlocks.key));
  return (
    <>
      <PageTitle title="Editorial pages" sub="Brand story, About, The Art of Oud, FAQ and policy pages. Pages marked DRAFT must be reviewed (ideally by a lawyer for legal pages) before launch." />
      <Table head={["Block", "Title", "Updated", ""]}>
        {rows.map((r) => (
          <tr key={r.key}>
            <td className="px-4 py-3"><Link className="link-luxe" href={`/admin/content/${r.key}`}>{r.key}</Link></td>
            <td className="px-4 py-3 text-ivory-dim">{r.titleEn}</td>
            <td className="px-4 py-3 text-ivory-dim">{dateFmt(r.updatedAt, "en")}</td>
            <td className="px-4 py-3">{/DRAFT/i.test(r.bodyEn) && <Badge tone="warn">draft</Badge>}</td>
          </tr>
        ))}
      </Table>
    </>
  );
}
