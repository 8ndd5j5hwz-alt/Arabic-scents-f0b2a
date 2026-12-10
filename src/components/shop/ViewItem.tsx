"use client";
import { useEffect } from "react";
import { track } from "@/lib/analytics";

export function ViewItem({ id, name, brand, price, currency }: { id: string; name: string; brand: string; price: number | null; currency: string }) {
  useEffect(() => {
    track("view_item", { currency, value: price ? price / 100 : undefined, items: [{ item_id: id, item_name: name, item_brand: brand, price: price ? price / 100 : undefined }] });
  }, [id, name, brand, price, currency]);
  return null;
}
