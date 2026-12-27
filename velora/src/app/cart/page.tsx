import type { Metadata } from "next";
import { CartView } from "@/components/cart-view";
import { getStripe } from "@/lib/stripe";

export const metadata: Metadata = { title: "Bag" };
export const dynamic = "force-dynamic"; // reads the Stripe key at request time

export default async function CartPage({ searchParams }: PageProps<"/cart">) {
  return <CartView demo={!getStripe()} cancelled={(await searchParams).cancelled === "1"} />;
}
