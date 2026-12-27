"use client";

import Link from "next/link";
import { useCart } from "./use-cart";

export function Header() {
  const count = useCart()?.reduce((n, l) => n + l.quantity, 0) ?? 0;
  return (
    <header className="relative z-10 flex h-18 items-center justify-between px-5 md:px-10">
      <Link href="/" className="py-2 font-display text-3xl">
        Velora
      </Link>
      <nav className="flex gap-6">
        <Link href="/#watches" className="py-2 underline-offset-4 hover:underline">
          Watches
        </Link>
        <Link href="/cart" className="py-2 underline-offset-4 hover:underline">
          Bag{count > 0 && ` (${count})`}
        </Link>
      </nav>
    </header>
  );
}
