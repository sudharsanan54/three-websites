import { createHmac, createHash, timingSafeEqual } from "node:crypto";

const HOURS = 8;
const sign = (value: string, secret: string) =>
  createHmac("sha256", secret).update(value).digest("hex");
/** Hashing first gives equal lengths, so the comparison leaks nothing about the input. */
const same = (a: string, b: string) =>
  timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());

export type AdminConfig = { password: string; secret: string };

/** Null when unset or too weak; the admin area then stays closed. */
export function adminConfig(env: Record<string, string | undefined> = process.env): AdminConfig | null {
  const { ADMIN_PASSWORD: password = "", ADMIN_SESSION_SECRET: secret = "" } = env;
  return password.length >= 12 && secret.length >= 32 ? { password, secret } : null;
}

export const checkPassword = (input: string, config: AdminConfig) => same(input, config.password);

export function issueToken(config: AdminConfig, now = Date.now()): string {
  const expires = String(now + HOURS * 3_600_000);
  return `${expires}.${sign(expires, config.secret)}`;
}

export function verifyToken(token: string | undefined, config: AdminConfig, now = Date.now()): boolean {
  const [expires, signature] = token?.split(".") ?? [];
  if (!expires || !signature) return false;
  return same(signature, sign(expires, config.secret)) && Number(expires) > now;
}
