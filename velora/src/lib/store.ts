import "server-only";
import { createStore, type Store } from "./orders";

// Kept on globalThis so hot reloading in dev doesn't open a new connection each time.
const cache = globalThis as { veloraStore?: Store };

export const getStore = () =>
  (cache.veloraStore ??= createStore(process.env.DATABASE_PATH || ".data/velora.db"));
