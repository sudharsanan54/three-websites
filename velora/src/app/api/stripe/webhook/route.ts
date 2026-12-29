import { getStore } from "@/lib/store";
import { getStripe, handleStripeEvent } from "@/lib/stripe";

export async function POST(request: Request) {
  const stripe = getStripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const store = getStore();
  if (!stripe || !secret || !store) return new Response("Stripe is not configured", { status: 503 });

  let event;
  try {
    // The signature covers the exact bytes, so verify the raw text before parsing.
    event = stripe.webhooks.constructEvent(
      await request.text(),
      request.headers.get("stripe-signature") ?? "",
      secret,
    );
  } catch {
    return new Response("Invalid signature", { status: 400 });
  }
  await handleStripeEvent(event, store);
  return Response.json({ received: true });
}
