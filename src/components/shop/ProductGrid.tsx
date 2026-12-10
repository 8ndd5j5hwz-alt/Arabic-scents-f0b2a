"use client";

import type { ProductCardData } from "@/lib/data";
import { ProductCard } from "./ProductCard";
import { useEffect } from "react";
import { track } from "@/lib/analytics";

export function ProductGrid({ items, listName, cols = 3 }: { items: ProductCardData[]; listName?: string; cols?: 3 | 4 }) {
  useEffect(() => {
    if (listName && items.length)
      track("view_item_list", { item_list_name: listName, items: items.slice(0, 20).map((p) => ({ item_id: p.id, item_name: p.name, item_brand: p.brand })) });
  }, [items, listName]);
  return (
    <ul className={`grid grid-cols-2 gap-x-4 gap-y-14 md:gap-x-6 ${cols === 4 ? "md:grid-cols-3 xl:grid-cols-4" : "md:grid-cols-3"}`}>
      {items.map((p, i) => (
        <li key={p.id}>
          <ProductCard p={p} index={i} priority={i < 3} />
        </li>
      ))}
    </ul>
  );
}
