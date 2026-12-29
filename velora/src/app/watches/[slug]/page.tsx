import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Configurator } from "@/components/configurator";
import { findWatch } from "@/lib/catalogue";
import { getStore } from "@/lib/store";

export const dynamic = "force-dynamic"; // stock must be current

export async function generateMetadata({ params }: PageProps<"/watches/[slug]">): Promise<Metadata> {
  const watch = findWatch((await params).slug);
  return watch ? { title: watch.name, description: watch.description } : {};
}

export default async function WatchPage({ params }: PageProps<"/watches/[slug]">) {
  const watch = findWatch((await params).slug);
  if (!watch) notFound();
  const stock = await getStore()?.stock();
  return <Configurator watch={watch} stock={stock?.[watch.slug] ?? watch.initialStock} />;
}
