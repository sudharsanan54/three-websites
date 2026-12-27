import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AfterOrder } from "@/components/after-order";
import { STRAPS, formatPrice } from "@/lib/catalogue";
import type { OrderStatus } from "@/lib/orders";
import { getStore } from "@/lib/store";

export const metadata: Metadata = { title: "Order", robots: { index: false } };
export const dynamic = "force-dynamic";

const COPY: Record<OrderStatus, [title: string, body: string]> = {
  demo: ["Demo order placed", "No payment was taken and nothing will be sent."],
  pending: ["Waiting for Stripe", "We haven't had confirmation of your test payment yet. This page updates by itself."],
  paid: ["Test payment confirmed", "Stripe has confirmed the payment. It was made in test mode, so no money moved."],
  review: ["We're checking this order", "The payment doesn't match the order, so someone needs to look at it."],
  expired: ["This order ran out of time", "It wasn't paid, and the watches have gone back into stock."],
  fulfilled: ["Order fulfilled", "This order has been marked as sent."],
};

export default async function OrderPage({ params }: PageProps<"/order/[id]">) {
  const order = getStore().get((await params).id);
  if (!order) notFound();
  const [title, body] = COPY[order.status];
  return (
    <div className="mx-auto max-w-2xl px-5 py-16">
      <AfterOrder status={order.status} />
      <h1 className="font-display text-5xl leading-tight md:text-6xl">{title}</h1>
      <p className="mt-4 text-lg">{body}</p>
      <ul className="mt-10 border-t border-line">
        {order.lines.map((l) => (
          <li key={l.slug + l.strap} className="flex justify-between gap-4 border-b border-line py-4">
            <span>
              {l.quantity} × {l.name}, {STRAPS[l.strap].label}
            </span>
            <span>{formatPrice(l.unitPrice * l.quantity)}</span>
          </li>
        ))}
      </ul>
      <p className="flex justify-between py-4 text-xl">
        <span>Total</span>
        <span>{formatPrice(order.total)}</span>
      </p>
      <p className="break-all text-sm text-muted">Order {order.id}</p>
    </div>
  );
}
