import type { Metadata } from "next";
import { AdminSignIn } from "@/components/admin-sign-in";
import { adminConfig } from "@/lib/admin-token";
import { STRAPS, WATCHES, formatPrice } from "@/lib/catalogue";
import { getStore } from "@/lib/store";
import { fulfilOrder, isAdmin, signOut, updateStock } from "./actions";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };
export const dynamic = "force-dynamic";

const date = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });

export default async function AdminPage() {
  if (!(await isAdmin()))
    return (
      <div className="px-5 py-16 md:px-10">
        <h1 className="font-display text-5xl">Admin</h1>
        {adminConfig() ? (
          <AdminSignIn />
        ) : (
          <p className="mt-6 max-w-[60ch]">
            Admin is closed. To open it, set <code>ADMIN_PASSWORD</code> (12 characters or more) and{" "}
            <code>ADMIN_SESSION_SECRET</code> (32 or more), then restart.
          </p>
        )}
      </div>
    );

  const store = getStore();
  if (!store)
    return (
      <div className="px-5 py-16 md:px-10">
        <h1 className="font-display text-5xl">Admin</h1>
        <p className="mt-6 max-w-[60ch]">
          No database is connected, so there are no orders or stock to show. Set{" "}
          <code>TURSO_DATABASE_URL</code> and <code>TURSO_AUTH_TOKEN</code>, then redeploy.
        </p>
      </div>
    );
  const [orders, stock] = await Promise.all([store.list(), store.stock()]);
  const paid = orders.filter((o) => o.status === "paid" || o.status === "fulfilled");
  const count = (s: string) => orders.filter((o) => o.status === s).length;

  return (
    <div className="px-5 py-12 md:px-10">
      <div className="flex items-baseline justify-between">
        <h1 className="font-display text-5xl">Admin</h1>
        <form action={signOut}>
          <button className="py-2 underline underline-offset-4">Sign out</button>
        </form>
      </div>
      <p className="mt-4 text-lg">
        {formatPrice(paid.reduce((n, o) => n + o.total, 0))} in test payments from {paid.length}{" "}
        {paid.length === 1 ? "order" : "orders"}. {count("paid")} to send, {count("review")} to
        review, {count("demo")} demo.
      </p>

      <h2 className="mt-12 font-display text-3xl">Orders</h2>
      {orders.length === 0 ? (
        <p className="mt-3 text-muted">No orders yet.</p>
      ) : (
        <div className="relative mt-4 overflow-x-auto">
          <table className="w-full text-left md:min-w-[760px]">
            <thead className="border-b border-ink max-md:sr-only">
              <tr>
                {["Placed", "Items", "Customer", "Status"].map((h) => <th key={h} className="py-2 pr-6 font-normal">{h}</th>)}
                <th className="py-2 pr-6 text-right">Total</th>
                <th><span className="sr-only">Action</span></th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id} className="border-b border-line align-top max-md:grid max-md:grid-cols-[1fr_auto] max-md:py-3">
                  <td className="whitespace-nowrap py-3 pr-6 max-md:py-1 max-md:text-muted">{date.format(new Date(o.createdAt))}</td>
                  <td className="py-3 pr-6 max-md:py-1">
                    {o.lines.map((l) => (
                      <div key={l.slug + l.strap}>{l.quantity} × {l.name}, {STRAPS[l.strap].label}</div>
                    ))}
                  </td>
                  <td className="py-3 pr-6 max-md:py-1">{o.email ?? <span className="text-muted">Not given</span>}</td>
                  <td className="py-3 pr-6 first-letter:uppercase max-md:py-1 max-md:pr-0 max-md:text-right max-md:[grid-area:1/2]">{o.status}</td>
                  <td className="py-3 pr-6 text-right tabular-nums max-md:py-1 max-md:pr-0 max-md:[grid-area:2/2]">{formatPrice(o.total)}</td>
                  <td className="py-1.5 text-right empty:max-md:hidden">
                    {o.status === "paid" && (
                      <form action={fulfilOrder}>
                        <input type="hidden" name="id" value={o.id} />
                        <button className="min-h-10 border border-ink px-4 hover:bg-white">Mark sent</button>
                      </form>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <h2 className="mt-12 font-display text-3xl">Stock</h2>
      <ul className="mt-4 max-w-md border-t border-line">
        {WATCHES.map((w) => (
          <li key={w.slug} className="border-b border-line py-2">
            <form action={updateStock} className="flex items-center gap-3">
              <input type="hidden" name="slug" value={w.slug} />
              <label className="flex flex-1 items-center justify-between">
                {w.name}
                <input key={stock[w.slug]} name="quantity" type="number" min={0} max={999} required defaultValue={stock[w.slug]} className="field w-24 text-right" />
              </label>
              <button className="min-h-11 border border-ink px-4 hover:bg-white">Save</button>
            </form>
          </li>
        ))}
      </ul>
    </div>
  );
}
