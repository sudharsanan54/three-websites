"use client";

import { useSyncExternalStore } from "react";
import { PLACES } from "@/data/places";

const KEY = "namma-trichy-day";
const EMPTY: string[] = [];
const listeners = new Set<() => void>();
let raw: string | null = null;
let cached = EMPTY;

function snapshot(): string[] {
  const next = localStorage.getItem(KEY);
  if (next !== raw) {
    raw = next;
    try {
      const value: unknown = JSON.parse(next ?? "[]");
      cached = Array.isArray(value) ? value.filter((s) => PLACES.some((p) => p.slug === s)) : EMPTY;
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
/** Slugs saved for the day; null while rendering on the server. */
export const useDay = () => useSyncExternalStore<string[] | null>(subscribe, snapshot, () => null);

export function setDay(slugs: string[]) {
  localStorage.setItem(KEY, JSON.stringify(slugs));
  listeners.forEach((l) => l());
}
export function toggleDay(slug: string) {
  const day = snapshot();
  setDay(day.includes(slug) ? day.filter((s) => s !== slug) : [...day, slug]);
}
