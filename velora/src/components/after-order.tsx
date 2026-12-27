"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import type { OrderStatus } from "@/lib/orders";
import { clearCart } from "./use-cart";

/** Empties the bag once the order is settled, and polls while Stripe's webhook is outstanding. */
export function AfterOrder({ status }: { status: OrderStatus }) {
  const router = useRouter();
  useEffect(() => {
    if (status === "demo" || status === "paid") clearCart();
    if (status !== "pending") return;
    const id = setInterval(() => router.refresh(), 3000);
    return () => clearInterval(id);
  }, [status, router]);
  return null;
}
