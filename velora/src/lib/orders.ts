import { randomUUID } from "node:crypto";
import { createClient, type Row } from "@libsql/client";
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

const SCHEMA = [
  `create table if not exists stock (
    slug text primary key,
    quantity integer not null check (quantity >= 0)
  )`,
  `create table if not exists orders (
    id text primary key,
    status text not null,
    total integer not null,
    email text,
    session_id text unique,
    created_at text not null
  )`,
  `create table if not exists order_lines (
    order_id text not null references orders (id),
    slug text not null,
    name text not null,
    strap text not null,
    quantity integer not null,
    unit_price integer not null
  )`,
  "create index if not exists order_lines_order on order_lines (order_id)",
];
const ORDER = "select id, status, total, email, session_id as sessionId, created_at as createdAt from orders";
const LINES = "select order_id as orderId, slug, name, strap, quantity, unit_price as unitPrice from order_lines";

const toOrder = (row: Row, lines: Row[]) =>
  ({ ...row, lines: lines.filter((l) => l.orderId === row.id) }) as unknown as Order;

/**
 * Every change is one statement or one batch, which the database applies whole or not at all.
 * url is a file: path or a hosted libsql: address.
 */
export function createStore(url: string, authToken?: string) {
  const client = createClient({ url, authToken });
  let ready: Promise<unknown> | undefined;
  /** Creates the tables once per process. A failure is forgotten, so the next request retries. */
  async function db() {
    ready ??= client.batch(
      [
        ...SCHEMA,
        ...WATCHES.map((w) => ({
          sql: "insert or ignore into stock (slug, quantity) values (?, ?)",
          args: [w.slug, w.initialStock],
        })),
      ],
      "write",
    );
    try {
      await ready;
    } catch (e) {
      ready = undefined;
      throw e;
    }
    return client;
  }

  async function get(id: string): Promise<Order | null> {
    const [order, lines] = await (await db()).batch(
      [
        { sql: `${ORDER} where id = ?`, args: [id] },
        { sql: `${LINES} where order_id = ?`, args: [id] },
      ],
      "read",
    );
    return order.rows[0] ? toOrder(order.rows[0], lines.rows) : null;
  }
  async function stock(): Promise<Record<string, number>> {
    const { rows } = await (await db()).execute("select slug, quantity from stock");
    return Object.fromEntries(rows.map((r) => [r.slug, r.quantity]));
  }

  return {
    get,
    stock,
    async list(): Promise<Order[]> {
      const newest = "order by created_at desc limit 200";
      const [orders, lines] = await (await db()).batch(
        [`${ORDER} ${newest}`, `${LINES} where order_id in (select id from orders ${newest})`],
        "read",
      );
      return orders.rows.map((o) => toOrder(o, lines.rows));
    },
    async setStock(slug: string, quantity: number) {
      await (await db()).execute({ sql: "update stock set quantity = ? where slug = ?", args: [quantity, slug] });
    },

    /** Reserves stock and records the order in one step, so two buyers can't take the last one. */
    async create(lines: CartLine[], status: "pending" | "demo"): Promise<Order> {
      const order: Order = {
        id: randomUUID(),
        status,
        total: cartTotal(lines),
        email: null,
        sessionId: null,
        createdAt: new Date().toISOString(),
        lines: lines.map((l) => {
          const { name, price } = findWatch(l.slug)!;
          return { ...l, name, unitPrice: price };
        }),
      };
      try {
        await (await db()).batch(
          [
            {
              sql: "insert into orders (id, status, total, created_at) values (?, ?, ?, ?)",
              args: [order.id, status, order.total, order.createdAt],
            },
            ...order.lines.flatMap((l) => [
              // Going below zero breaks the table's check, which undoes the whole batch.
              { sql: "update stock set quantity = quantity - ? where slug = ?", args: [l.quantity, l.slug] },
              {
                sql: "insert into order_lines values (?, ?, ?, ?, ?, ?)",
                args: [order.id, l.slug, l.name, l.strap, l.quantity, l.unitPrice],
              },
            ]),
          ],
          "write",
        );
      } catch (e) {
        const left = await stock();
        const wanted = (slug: string) => lines.reduce((n, l) => n + (l.slug === slug ? l.quantity : 0), 0);
        const short = order.lines.find((l) => wanted(l.slug) > (left[l.slug] ?? 0));
        if (short) throw new StockError(`${short.name} doesn't have enough left in stock.`);
        throw e;
      }
      return order;
    },
    async attachSession(id: string, sessionId: string) {
      await (await db()).execute({ sql: "update orders set session_id = ? where id = ?", args: [sessionId, id] });
    },

    /** Safe to call repeatedly: Stripe can deliver the same event more than once. */
    async markPaid(id: string, payment: { amount: number | null; currency: string | null; email: string | null }) {
      await (await db()).execute({
        sql: `update orders
          set email = ?,
              status = case when status = 'pending' and total = ? and ? = 'inr' then 'paid' else 'review' end
          where id = ? and status in ('pending', 'expired')`,
        args: [payment.email, payment.amount, payment.currency?.toLowerCase() ?? null, id],
      });
    },
    /** Returns reserved stock. Does nothing unless the order is still pending. */
    async release(id: string) {
      await (await db()).batch(
        [
          {
            sql: `update stock
              set quantity = quantity + (select sum(l.quantity) from order_lines l where l.order_id = ? and l.slug = stock.slug)
              where slug in (select slug from order_lines where order_id = ?)
                and exists (select 1 from orders where id = ? and status = 'pending')`,
            args: [id, id, id],
          },
          { sql: "update orders set status = 'expired' where id = ? and status = 'pending'", args: [id] },
        ],
        "write",
      );
    },
    async fulfil(id: string) {
      await (await db()).execute({ sql: "update orders set status = 'fulfilled' where id = ? and status = 'paid'", args: [id] });
    },
  };
}
export type Store = ReturnType<typeof createStore>;
