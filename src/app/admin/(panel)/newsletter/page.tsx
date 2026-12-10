import { desc } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { dateFmt } from "@/lib/format";
import { PageTitle, Table, btn } from "@/components/admin/ui";

export const metadata = { title: "Newsletter" };

export default async function Newsletter() {
  await requireRole(["admin"]);
  const db = await getDb();
  const rows = await db.select().from(schema.newsletterSubscribers).orderBy(desc(schema.newsletterSubscribers.createdAt)).limit(500);
  return (
    <>
      <PageTitle
        title="Newsletter subscribers"
        sub="Export the list as CSV to import into your e-mail platform (Klaviyo, Mailchimp…)."
        // File download from a route handler, not a page navigation.
        // eslint-disable-next-line @next/next/no-html-link-for-pages
        action={<a href="/admin/newsletter/export" className={btn}>Download CSV</a>}
      />
      {rows.length === 0 ? (
        <p className="text-sm text-ivory-dim">No subscribers yet.</p>
      ) : (
        <Table head={["Email", "Language", "Subscribed"]}>
          {rows.map((r) => (
            <tr key={r.email}>
              <td className="px-4 py-3">{r.email}</td>
              <td className="px-4 py-3 text-ivory-dim">{r.locale}</td>
              <td className="px-4 py-3 text-ivory-dim">{dateFmt(r.createdAt, "en")}</td>
            </tr>
          ))}
        </Table>
      )}
    </>
  );
}
