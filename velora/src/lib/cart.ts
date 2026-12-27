import { STRAPS, findWatch, type Strap } from "./catalogue";

export type CartLine = { slug: string; strap: Strap; quantity: number };

export const MAX_PER_LINE = 2;
/** Stripe's largest single INR charge: eight digits of paise. */
export const MAX_TOTAL = 99_999_999;

/** Checks untrusted cart data (request body or localStorage). Returns null if any of it is wrong. */
export function parseCart(input: unknown): CartLine[] | null {
  if (!Array.isArray(input) || input.length > 20) return null;
  const lines = new Map<string, CartLine>();
  for (const raw of input) {
    if (typeof raw !== "object" || raw === null) return null;
    const { slug, strap, quantity } = raw as Record<string, unknown>;
    if (typeof slug !== "string" || typeof strap !== "string") return null;
    if (!Number.isInteger(quantity) || (quantity as number) < 1) return null;
    const watch = findWatch(slug);
    if (!watch || !Object.hasOwn(STRAPS, strap) || !watch.straps.includes(strap as Strap)) return null;
    const key = `${slug}/${strap}`;
    const total = (lines.get(key)?.quantity ?? 0) + (quantity as number);
    if (total > MAX_PER_LINE) return null;
    lines.set(key, { slug, strap: strap as Strap, quantity: total });
  }
  return [...lines.values()];
}

export const cartTotal = (lines: CartLine[]) =>
  lines.reduce((sum, l) => sum + findWatch(l.slug)!.price * l.quantity, 0);
