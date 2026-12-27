"use client";

import { useSyncExternalStore } from "react";
import { MAX_PER_LINE, parseCart, type CartLine } from "@/lib/cart";
import type { Strap } from "@/lib/catalogue";

const KEY = "velora-cart";
const EMPTY: CartLine[] = [];
const listeners = new Set<() => void>();
let raw: string | null = null;
let cached = EMPTY;

function snapshot(): CartLine[] {
  const next = localStorage.getItem(KEY);
  if (next !== raw) {
    raw = next;
    try {
      cached = parseCart(JSON.parse(next ?? "[]")) ?? EMPTY;
    } catch {
      cached = EMPTY;
    }
  }
  return cached;
}
function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}
function save(lines: CartLine[]) {
  localStorage.setItem(KEY, JSON.stringify(lines));
  listeners.forEach((l) => l());
}

/** null while rendering on the server, where the cart isn't known. */
export const useCart = () => useSyncExternalStore<CartLine[] | null>(subscribe, snapshot, () => null);

export function setQuantity(slug: string, strap: Strap, quantity: number) {
  const same = (l: CartLine) => l.slug === slug && l.strap === strap;
  const lines = snapshot();
  const q = Math.min(quantity, MAX_PER_LINE);
  if (q < 1) save(lines.filter((l) => !same(l)));
  else if (lines.some(same)) save(lines.map((l) => (same(l) ? { ...l, quantity: q } : l)));
  else save([...lines, { slug, strap, quantity: q }]);
}
export const clearCart = () => save([]);
