import { desc } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { markMessage } from "@/lib/actions/admin";
import { dateFmt, cx } from "@/lib/format";
import { Badge, Flash, PageTitle } from "@/components/admin/ui";

export const metadata = { title: "Messages" };

export default async function Messages({ searchParams }: { searchParams: Promise<{ ok?: string; err?: string }> }) {
  await requireRole(["admin"]);
  const sp = await searchParams;
  const db = await getDb();
  const rows = await db.select().from(schema.contactMessages).orderBy(desc(schema.contactMessages.createdAt)).limit(300);
  return (
    <>
      <PageTitle title="Contact messages" sub="Sent from the Contact page. Reply directly by e-mail or phone." />
      <Flash ok={sp.ok} err={sp.err} />
      {rows.length === 0 && <p className="text-sm text-ivory-dim">No messages yet.</p>}
      <ul className="space-y-4">
        {rows.map((m) => (
          <li key={m.id} className={cx("border p-5", m.isRead ? "border-line opacity-70" : "border-gold/50")}>
            <div className="mb-2 flex flex-wrap items-center gap-3 text-sm">
              {!m.isRead && <Badge tone="gold">new</Badge>}
              <strong className="font-normal">{m.name}</strong>
              <a className="link-luxe text-ivory-dim" href={`mailto:${m.email}?subject=${encodeURIComponent("Re: " + m.subject)}`}>{m.email}</a>
              {m.phone && <a className="link-luxe text-ivory-dim" href={`tel:${m.phone}`}>{m.phone}</a>}
              <span className="text-ivory-dim">· {dateFmt(m.createdAt, "en")}</span>
            </div>
            <p className="font-display text-lg">{m.subject}</p>
            <p className="whitespace-pre-line text-sm text-ivory-dim" dir="auto">{m.message}</p>
            <form action={markMessage} className="mt-3">
              <input type="hidden" name="id" value={m.id} />
              <input type="hidden" name="read" value={m.isRead ? "0" : "1"} />
              <button className="text-xs uppercase tracking-[0.16em] text-champagne hover:text-ivory">{m.isRead ? "Mark unread" : "Mark as read"}</button>
            </form>
          </li>
        ))}
      </ul>
    </>
  );
}
