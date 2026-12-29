import Stripe from "stripe";
import type { Store } from "./orders";

/** Null means demo mode. This build is for test mode only, so live keys are refused. */
export function getStripe(key = process.env.STRIPE_SECRET_KEY): Stripe | null {
  if (!key) return null;
  if (!/^(sk|rk)_test_/.test(key))
    throw new Error("STRIPE_SECRET_KEY must be a test-mode key (sk_test_… or rk_test_…).");
  return new Stripe(key);
}

export async function handleStripeEvent(event: Stripe.Event, store: Store) {
  switch (event.type) {
    case "checkout.session.completed":
    case "checkout.session.async_payment_succeeded": {
      const session = event.data.object;
      // "completed" can arrive before a delayed payment method has actually paid.
      if (session.payment_status !== "paid" || !session.client_reference_id) return;
      await store.markPaid(session.client_reference_id, {
        amount: session.amount_total,
        currency: session.currency,
        email: session.customer_details?.email ?? null,
      });
      return;
    }
    case "checkout.session.expired":
    case "checkout.session.async_payment_failed": {
      const id = event.data.object.client_reference_id;
      if (id) await store.release(id);
    }
  }
}
