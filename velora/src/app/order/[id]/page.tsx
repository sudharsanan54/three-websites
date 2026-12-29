import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AfterOrder } from "@/components/after-order";
import { LiveWatch } from "@/components/live-watch";
import { STRAPS, dialStyle, findWatch, formatPrice } from "@/lib/catalogue";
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
  const order = await getStore()?.get((await params).id);
  if (!order) notFound();
  const [title, body] = COPY[order.status];
  // Up to three watches fit beside the message; the list below has them all.
  const watches = order.lines
    .flatMap((l) => {
      const watch = findWatch(l.slug);
      return watch ? [{ watch, strap: l.strap }] : [];
    })
    .slice(0, 3);
  return (
    <>
      <section
        {...dialStyle(watches[0]?.watch.dial ?? "#14181a")}
        className="dial grid gap-x-10 overflow-hidden px-5 md:grid-cols-2 md:px-10"
      >
        <div className="py-10 md:self-center md:py-20">
          <AfterOrder status={order.status} />
          <h1 className="font-display text-5xl leading-tight md:text-7xl">{title}</h1>
          <p className="mt-4 max-w-[40ch] text-lg">{body}</p>
        </div>
        <div className="flex h-64 items-center justify-center gap-2 md:h-[28rem]">
          {watches.map(({ watch, strap }) => (
            <LiveWatch key={watch.slug + strap} watch={watch} strap={strap} className="h-[130%] min-w-0" />
          ))}
        </div>
      </section>
      <div className="max-w-3xl px-5 py-12 md:px-10">
      <ul className="border-t border-line">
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
        <Link href="/#watches" className="mt-4 inline-block py-2 underline underline-offset-4">
          Back to the watches
        </Link>
      </div>
    </>
  );
}
