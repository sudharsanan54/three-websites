"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { adminConfig, checkPassword, issueToken, verifyToken } from "@/lib/admin-token";
import { findWatch } from "@/lib/catalogue";
import { getStore } from "@/lib/store";

const COOKIE = "velora-admin";

export async function isAdmin(): Promise<boolean> {
  const config = adminConfig();
  return !!config && verifyToken((await cookies()).get(COOKIE)?.value, config);
}
/** Server actions are public endpoints, so each one checks for itself. */
async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin");
}

export async function signIn(_previous: string, form: FormData): Promise<string> {
  const config = adminConfig();
  await new Promise((r) => setTimeout(r, 700)); // slows guessing
  if (!config || !checkPassword(String(form.get("password") ?? ""), config))
    return "That password isn't right.";
  (await cookies()).set(COOKIE, issueToken(config), {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/admin",
    maxAge: 8 * 3600,
  });
  redirect("/admin");
}

export async function signOut() {
  (await cookies()).delete({ name: COOKIE, path: "/admin" });
  redirect("/admin");
}

export async function fulfilOrder(form: FormData) {
  await requireAdmin();
  await getStore()?.fulfil(String(form.get("id")));
  revalidatePath("/admin");
}

export async function updateStock(form: FormData) {
  await requireAdmin();
  const slug = String(form.get("slug"));
  const quantity = Number(form.get("quantity"));
  if (!findWatch(slug) || !Number.isInteger(quantity) || quantity < 0 || quantity > 999) return;
  await getStore()?.setStock(slug, quantity);
  revalidatePath("/admin");
}
