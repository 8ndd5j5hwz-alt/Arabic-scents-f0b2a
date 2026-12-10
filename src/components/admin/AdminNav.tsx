"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cx } from "@/lib/format";

const GROUPS: { title: string; items: { href: string; label: string; admin?: boolean }[] }[] = [
  { title: "Overview", items: [{ href: "/admin", label: "Dashboard" }] },
  {
    title: "Sales",
    items: [
      { href: "/admin/orders", label: "Orders", admin: true },
      { href: "/admin/customers", label: "Customers", admin: true },
      { href: "/admin/coupons", label: "Coupons", admin: true },
      { href: "/admin/shipping", label: "Shipping", admin: true },
    ],
  },
  {
    title: "Catalogue",
    items: [
      { href: "/admin/products", label: "Products & pricing" },
      { href: "/admin/collections", label: "Collections" },
      { href: "/admin/brands", label: "Brands" },
      { href: "/admin/categories", label: "Categories" },
      { href: "/admin/reviews", label: "Reviews" },
    ],
  },
  {
    title: "Content",
    items: [
      { href: "/admin/banners", label: "Banners & videos" },
      { href: "/admin/content", label: "Editorial pages" },
      { href: "/admin/messages", label: "Contact messages", admin: true },
      { href: "/admin/newsletter", label: "Newsletter", admin: true },
      { href: "/admin/settings", label: "Store settings", admin: true },
    ],
  },
];

export function AdminNav({ role }: { role: string }) {
  const path = usePathname();
  return (
    <nav className="no-scrollbar flex gap-6 overflow-x-auto px-6 pb-4 lg:block lg:space-y-6 lg:pb-6" aria-label="Admin">
      {GROUPS.map((g) => {
        const items = g.items.filter((i) => !i.admin || role === "admin");
        if (!items.length) return null;
        return (
          <div key={g.title} className="shrink-0">
            <p className="mb-2 hidden text-[0.6rem] uppercase tracking-[0.24em] text-ivory-dim/60 lg:block">{g.title}</p>
            <ul className="flex gap-4 lg:block lg:space-y-1">
              {items.map((i) => {
                const active = i.href === "/admin" ? path === "/admin" : path.startsWith(i.href);
                return (
                  <li key={i.href}>
                    <Link
                      href={i.href}
                      className={cx(
                        "block whitespace-nowrap py-1.5 text-sm transition-colors lg:border-l lg:pl-3",
                        active ? "border-gold text-ivory" : "border-transparent text-ivory-dim hover:text-ivory",
                      )}
                    >
                      {i.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </nav>
  );
}
