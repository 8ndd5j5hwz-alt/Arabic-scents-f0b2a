import { desc, ilike, or, sql } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { setUserRole } from "@/lib/actions/admin";
import { dateFmt } from "@/lib/format";
import { Flash, PageTitle, Table, btn } from "@/components/admin/ui";
import { Submit } from "@/components/admin/client";

export const metadata = { title: "Customers" };

export default async function Customers({ searchParams }: { searchParams: Promise<{ q?: string; ok?: string; err?: string }> }) {
  const me = await requireRole(["admin"]);
  const sp = await searchParams;
  const db = await getDb();
  const U = schema.users;
  const rows = await db
    .select({ u: U, orders: sql<number>`(select count(*)::int from ${schema.orders} where ${schema.orders.userId} = ${U.id})` })
    .from(U)
    .where(sp.q ? or(ilike(U.email, `%${sp.q}%`), ilike(U.name, `%${sp.q}%`)) : undefined)
    .orderBy(desc(U.createdAt))
    .limit(200);
  return (
    <>
      <PageTitle title="Customers & team" sub="Customers register at checkout or from the account page. Give staff the editor role (catalogue and content) or admin (everything)." />
      <Flash ok={sp.ok} err={sp.err} />
      <form className="mb-6 flex gap-3">
        <input name="q" defaultValue={sp.q} placeholder="Name or email" className="field-box max-w-md text-sm" />
        <button className={btn}>Search</button>
      </form>
      <Table head={["Name", "Email", "Joined", "Orders", "Marketing", "Role"]}>
        {rows.map(({ u, orders }) => (
          <tr key={u.id}>
            <td className="px-4 py-3">{u.name}</td>
            <td className="px-4 py-3 text-ivory-dim">{u.email}<div className="text-xs">{u.phone}</div></td>
            <td className="px-4 py-3 text-ivory-dim">{dateFmt(u.createdAt, "en")}</td>
            <td className="px-4 py-3">{orders}</td>
            <td className="px-4 py-3 text-ivory-dim">{u.marketingOptIn ? "opted in" : "—"}</td>
            <td className="px-4 py-3">
              {u.id === me.userId ? (
                <span className="text-champagne">{u.role} (you)</span>
              ) : (
                <form action={setUserRole} className="flex items-center gap-2">
                  <input type="hidden" name="id" value={u.id} />
                  <select name="role" defaultValue={u.role} className="field-box !w-32 !py-2 text-xs">
                    <option value="customer">customer</option>
                    <option value="editor">editor</option>
                    <option value="admin">admin</option>
                  </select>
                  <Submit>Set</Submit>
                </form>
              )}
            </td>
          </tr>
        ))}
      </Table>
    </>
  );
}
