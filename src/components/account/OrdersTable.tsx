import Link from "next/link";
import type { Dictionary, Locale } from "@/lib/i18n";
import { dateFmt, money } from "@/lib/format";
import type { Order } from "@/lib/db/schema";

export function OrdersTable({ orders, t, lang }: { orders: Order[]; t: Dictionary; lang: Locale }) {
  if (!orders.length) return <p className="text-ivory-dim">{t.account.noOrders}</p>;
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[560px] text-sm">
        <thead>
          <tr className="border-b border-line text-start text-xs uppercase tracking-[0.15em] text-ivory-dim rtl:tracking-normal">
            <th className="py-3 text-start font-normal">{t.account.order}</th>
            <th className="py-3 text-start font-normal">{t.account.date}</th>
            <th className="py-3 text-start font-normal">{t.account.status}</th>
            <th className="py-3 text-end font-normal">{t.account.total}</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o.id} className="border-b border-line">
              <td className="py-4 font-display text-lg">#{o.number}</td>
              <td className="py-4 text-ivory-dim">{dateFmt(o.createdAt, lang)}</td>
              <td className="py-4">{t.status[o.status]}</td>
              <td className="py-4 text-end text-champagne">{money(o.total, o.currency, lang)}</td>
              <td className="py-4 text-end">
                <Link href={`/${lang}/account/orders/${o.number}`} className="link-luxe text-xs uppercase tracking-[0.15em] rtl:tracking-normal">
                  {t.account.view}
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
