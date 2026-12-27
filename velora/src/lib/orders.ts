import { randomUUID } from "node:crypto";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { cartTotal, type CartLine } from "./cart";
import { WATCHES, findWatch } from "./catalogue";

/**
 * pending   stock reserved, waiting for Stripe
 * paid      confirmed by a signed Stripe webhook
 * review    Stripe reports a payment that doesn't match the order; needs a person
 * expired   never paid, stock returned
 * fulfilled shipped
 * demo      placed without Stripe, no money involved
 */
export type OrderStatus = "pending" | "paid" | "review" | "expired" | "fulfilled" | "demo";
export type Order = {
  id: string;
  status: OrderStatus;
  total: number;
  email: string | null;
  sessionId: string | null;
  createdAt: string;
  lines: (CartLine & { name: string; unitPrice: number })[];
};

export class StockError extends Error {
  name = "StockError";
}
/** By name, not instanceof: the shared store can come from another route's copy of this module. */
export const isStockError = (e: unknown): e is Error => e instanceof Error && e.name === "StockError";

export function createStore(path: string) {
  if (path !== ":memory:") mkdirSync(dirname(path), { recursive: true });
  const db = new DatabaseSync(path);
  db.exec(`
    pragma journal_mode = wal;
    pragma busy_timeout = 5000;
    create table if not exists stock (
      slug text primary key,
      quantity integer not null check (quantity >= 0)
    );
    create table if not exists orders (
      id text primary key,
      status text not null,
      total integer not null,
      email text,
      session_id text unique,
      created_at text not null
    );
    create table if not exists order_lines (
      order_id text not null references orders (id),
      slug text not null,
      name text not null,
      strap text not null,
      quantity integer not null,
      unit_price integer not null
    );
    create index if not exists order_lines_order on order_lines (order_id);
  `);
  const seed = db.prepare("insert or ignore into stock (slug, quantity) values (?, ?)");
  for (const w of WATCHES) seed.run(w.slug, w.initialStock);

  function transaction<T>(work: () => T): T {
    db.exec("begin immediate");
    try {
      const result = work();
      db.exec("commit");
      return result;
    } catch (e) {
      db.exec("rollback");
      throw e;
    }
  }

  function get(id: string): Order | null {
    const row = db
      .prepare(
        "select id, status, total, email, session_id as sessionId, created_at as createdAt from orders where id = ?",
      )
      .get(id);
    if (!row) return null;
    const lines = db
      .prepare(
        "select slug, name, strap, quantity, unit_price as unitPrice from order_lines where order_id = ?",
      )
      .all(id);
    return { ...row, lines: lines.map((l) => ({ ...l })) } as unknown as Order;
  }

  return {
    get,
    list(): Order[] {
      const ids = db.prepare("select id from orders order by created_at desc limit 200").all();
      return ids.map((r) => get(r.id as string)!);
    },
    stock(): Record<string, number> {
      const rows = db.prepare("select slug, quantity from stock").all();
      return Object.fromEntries(rows.map((r) => [r.slug, r.quantity]));
    },
    setStock(slug: string, quantity: number) {
      db.prepare("update stock set quantity = ? where slug = ?").run(quantity, slug);
    },

    /** Reserves stock and records the order in one step, so two buyers can't take the last one. */
    create(lines: CartLine[], status: "pending" | "demo"): Order {
      const id = randomUUID();
      return transaction(() => {
        db.prepare("insert into orders (id, status, total, created_at) values (?, ?, ?, ?)").run(
          id,
          status,
          cartTotal(lines),
          new Date().toISOString(),
        );
        for (const l of lines) {
          const watch = findWatch(l.slug)!;
          const taken = db
            .prepare("update stock set quantity = quantity - ? where slug = ? and quantity >= ?")
            .run(l.quantity, l.slug, l.quantity);
          if (!taken.changes) throw new StockError(`${watch.name} doesn't have enough left in stock.`);
          db.prepare("insert into order_lines values (?, ?, ?, ?, ?, ?)").run(
            id, l.slug, watch.name, l.strap, l.quantity, watch.price,
          );
        }
        return get(id)!;
      });
    },
    attachSession(id: string, sessionId: string) {
      db.prepare("update orders set session_id = ? where id = ?").run(sessionId, id);
    },

    /** Safe to call repeatedly: Stripe can deliver the same event more than once. */
    markPaid(id: string, payment: { amount: number | null; currency: string | null; email: string | null }) {
      transaction(() => {
        const order = get(id);
        if (!order || (order.status !== "pending" && order.status !== "expired")) return;
        const matches =
          order.status === "pending" &&
          payment.amount === order.total &&
          payment.currency?.toLowerCase() === "inr";
        db.prepare("update orders set status = ?, email = ? where id = ?").run(
          matches ? "paid" : "review",
          payment.email,
          id,
        );
      });
    },
    /** Returns reserved stock. Does nothing unless the order is still pending. */
    release(id: string) {
      transaction(() => {
        const order = get(id);
        if (order?.status !== "pending") return;
        db.prepare("update orders set status = 'expired' where id = ?").run(id);
        for (const l of order.lines)
          db.prepare("update stock set quantity = quantity + ? where slug = ?").run(l.quantity, l.slug);
      });
    },
    fulfil(id: string) {
      db.prepare("update orders set status = 'fulfilled' where id = ? and status = 'paid'").run(id);
    },
  };
}
export type Store = ReturnType<typeof createStore>;
