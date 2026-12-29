import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import Stripe from "stripe";
import { beforeEach, describe, expect, it } from "vitest";
import { adminConfig, checkPassword, issueToken, verifyToken } from "./admin-token";
import { cartTotal, parseCart } from "./cart";
import { WATCHES, dialStyle } from "./catalogue";
import { createStore, StockError, type Store } from "./orders";
import { getStripe, handleStripeEvent } from "./stripe";

const line = (slug: string, strap: string, quantity: unknown = 1) => ({ slug, strap, quantity });

describe("parseCart", () => {
  it("merges duplicate lines and ignores prices sent by the browser", () => {
    const cart = parseCart([{ ...line("meridian", "tan"), price: 1 }, line("meridian", "tan")])!;
    expect(cart).toEqual([line("meridian", "tan", 2)]);
    expect(cartTotal(cart)).toBe(2 * 18_500_000);
  });
  it.each([
    ["unknown watch", [line("nope", "tan")]],
    ["strap not offered", [line("meridian", "navy")]],
    ["inherited key as strap", [line("meridian", "constructor")]],
    ["negative quantity", [line("meridian", "tan", -1)]],
    ["fractional quantity", [line("meridian", "tan", 0.5)]],
    ["over the limit across lines", [line("meridian", "tan", 2), line("meridian", "tan", 1)]],
    ["not an array", { length: 1 }],
    ["null line", [null]],
  ])("rejects %s", (_name, input) => expect(parseCart(input)).toBeNull());
});

describe("orders", () => {
  let store: Store;
  const vesper = parseCart([line("vesper", "navy", 2)])!; // 3 in stock
  const total = cartTotal(vesper);
  const event = (type: string, id: string, extra = {}) =>
    ({
      type,
      data: {
        object: {
          client_reference_id: id, payment_status: "paid", amount_total: total,
          currency: "inr", customer_details: { email: "a@example.com" }, ...extra,
        },
      },
    }) as unknown as Stripe.Event;
  beforeEach(() => {
    store = createStore(`file:${join(mkdtempSync(join(tmpdir(), "velora-")), "test.db")}`);
  });

  it("refuses to oversell and leaves no half-made order", async () => {
    await store.create(vesper, "pending");
    await expect(store.create(vesper, "pending")).rejects.toThrow(StockError);
    expect((await store.stock()).vesper).toBe(1);
    expect(await store.list()).toHaveLength(1);
  });
  it("sells the last one once when buyers arrive together", async () => {
    const tries = await Promise.allSettled([1, 2, 3].map(() => store.create(vesper, "demo")));
    expect(tries.filter((t) => t.status === "fulfilled")).toHaveLength(1);
    expect((await store.stock()).vesper).toBe(1);
  });
  it("rolls back earlier lines when a later one is out of stock", async () => {
    await store.setStock("vesper", 0);
    await expect(store.create([...parseCart([line("carmine", "black")])!, ...vesper], "pending")).rejects.toThrow(StockError);
    expect((await store.stock()).carmine).toBe(8);
  });
  it("is paid once, even when the webhook repeats or expires late", async () => {
    const { id } = await store.create(vesper, "pending");
    await handleStripeEvent(event("checkout.session.completed", id), store);
    await handleStripeEvent(event("checkout.session.completed", id), store);
    await handleStripeEvent(event("checkout.session.expired", id), store);
    expect(await store.get(id)).toMatchObject({ status: "paid", email: "a@example.com" });
    expect((await store.stock()).vesper).toBe(1);
  });
  it("stays pending while a delayed payment is unpaid", async () => {
    const { id } = await store.create(vesper, "pending");
    await handleStripeEvent(event("checkout.session.completed", id, { payment_status: "unpaid" }), store);
    expect((await store.get(id))?.status).toBe("pending");
  });
  it("sends mismatched amounts and payments after expiry to review", async () => {
    const a = (await store.create(vesper, "pending")).id;
    await handleStripeEvent(event("checkout.session.completed", a, { amount_total: 100 }), store);
    expect((await store.get(a))?.status).toBe("review");
    await store.setStock("vesper", 2);
    const b = (await store.create(vesper, "pending")).id;
    await handleStripeEvent(event("checkout.session.expired", b), store);
    await handleStripeEvent(event("checkout.session.expired", b), store);
    expect((await store.stock()).vesper).toBe(2);
    await handleStripeEvent(event("checkout.session.completed", b), store);
    expect((await store.get(b))?.status).toBe("review");
  });
  it("never marks a demo order paid or fulfilled", async () => {
    const { id } = await store.create(vesper, "demo");
    await handleStripeEvent(event("checkout.session.completed", id), store);
    await store.fulfil(id);
    expect((await store.get(id))?.status).toBe("demo");
  });
});

describe("keys and admin sessions", () => {
  const config = { password: "correct horse battery", secret: "s".repeat(32) };
  it("refuses live Stripe keys and treats no key as demo mode", () => {
    expect(getStripe("")).toBeNull();
    expect(() => getStripe("sk_live_x")).toThrow(/test-mode/);
  });
  it("keeps admin closed with missing or weak settings", () => {
    expect(adminConfig({})).toBeNull();
    expect(adminConfig({ ADMIN_PASSWORD: "short", ADMIN_SESSION_SECRET: config.secret })).toBeNull();
  });
  it("accepts only unexpired tokens signed with this secret", () => {
    const token = issueToken(config, 0);
    expect(verifyToken(token, config, 1)).toBe(true);
    expect(verifyToken(token, config, 9 * 3_600_000)).toBe(false);
    expect(verifyToken(token.replace(/^\d+/, "99999999999999"), config, 1)).toBe(false);
    expect(verifyToken(token, { ...config, secret: "x".repeat(32) }, 1)).toBe(false);
    expect(checkPassword("correct horse battery", config)).toBe(true);
    expect(checkPassword("correct horse", config)).toBe(false);
  });
});

it("text on every dial colour is readable", () => {
  const luminance = (hex: string) => {
    const [r, g, b] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  for (const { slug, dial } of WATCHES) {
    const on = (dialStyle(dial).style as Record<string, string>)["--on"];
    const [hi, lo] = [luminance(dial), luminance(on)].sort((a, b) => b - a);
    expect((hi + 0.05) / (lo + 0.05), slug).toBeGreaterThanOrEqual(4.5);
  }
});
