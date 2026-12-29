import { MAX_TOTAL, cartTotal, parseCart } from "@/lib/cart";
import { STRAPS } from "@/lib/catalogue";
import { isStockError, type Order } from "@/lib/orders";
import { getStore } from "@/lib/store";
import { getStripe } from "@/lib/stripe";

const fail = (error: string, status: number) => Response.json({ error }, { status });

export async function POST(request: Request) {
  const lines = parseCart(await request.json().catch(() => null));
  if (!lines?.length) return fail("Something in your bag is no longer available. Remove it and try again.", 400);
  if (cartTotal(lines) > MAX_TOTAL)
    return fail("One card payment can't go above ₹9,99,999. Remove a watch and order it separately.", 400);

  const stripe = getStripe();
  const store = getStore();
  if (!store) return fail("This shop can't take orders yet, because its database isn't connected.", 503);
  let order: Order;
  try {
    order = await store.create(lines, stripe ? "pending" : "demo");
  } catch (e) {
    if (isStockError(e)) return fail(e.message, 409);
    throw e;
  }
  if (!stripe) return Response.json({ url: `/order/${order.id}` });

  const origin = process.env.SITE_URL || new URL(request.url).origin;
  try {
    const session = await stripe.checkout.sessions.create(
      {
        mode: "payment",
        client_reference_id: order.id,
        line_items: order.lines.map((l) => ({
          quantity: l.quantity,
          price_data: {
            currency: "inr",
            unit_amount: l.unitPrice,
            product_data: { name: l.name, description: STRAPS[l.strap].label },
          },
        })),
        billing_address_collection: "required",
        shipping_address_collection: { allowed_countries: ["IN"] },
        expires_at: Math.floor(Date.now() / 1000) + 31 * 60, // Stripe's minimum is 30 minutes
        success_url: `${origin}/order/${order.id}`,
        cancel_url: `${origin}/cart?cancelled=1`,
      },
      { idempotencyKey: order.id },
    );
    await store.attachSession(order.id, session.id);
    return Response.json({ url: session.url });
  } catch (e) {
    await store.release(order.id);
    console.error("Stripe checkout failed", e);
    return fail("Checkout couldn't be opened. Nothing was charged. Try again in a minute.", 502);
  }
}
