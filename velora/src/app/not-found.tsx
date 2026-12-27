import Link from "next/link";

export default function NotFound() {
  return (
    <div className="px-5 py-24 md:px-10">
      <h1 className="font-display text-5xl">We can&apos;t find that page</h1>
      <Link href="/#watches" className="mt-6 inline-block py-2 underline underline-offset-4">
        See all six watches
      </Link>
    </div>
  );
}
