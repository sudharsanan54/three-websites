import "server-only";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { createStore, type Store } from "./orders";

// Kept on globalThis so hot reloading in dev doesn't open a new connection each time.
const cache = globalThis as { veloraStore?: Store };

function open(): Store | null {
  const { TURSO_DATABASE_URL, TURSO_AUTH_TOKEN, VERCEL, DATABASE_PATH } = process.env;
  if (TURSO_DATABASE_URL) return createStore(TURSO_DATABASE_URL, TURSO_AUTH_TOKEN);
  // Vercel's machines don't share or keep files, so an order written to one would be lost.
  if (VERCEL) return null;
  const path = resolve(/* turbopackIgnore: true */ DATABASE_PATH || ".data/velora.db");
  mkdirSync(dirname(path), { recursive: true });
  return createStore(`file:${path}`);
}

/** Null when there is nowhere safe to keep orders. The shop can then be browsed but not used. */
export const getStore = (): Store | null => (cache.veloraStore ??= open() ?? undefined) ?? null;
