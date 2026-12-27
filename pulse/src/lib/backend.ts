import { createDemoBackend } from "./demo-backend";
import { createSupabaseBackend } from "./supabase-backend";
import type { Backend } from "./types";

let backend: Backend | undefined;

/** Browser only. Live when both Supabase variables are set at build time, demo otherwise. */
export function getBackend(): Backend {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return (backend ??= url && key ? createSupabaseBackend(url, key) : createDemoBackend());
}
