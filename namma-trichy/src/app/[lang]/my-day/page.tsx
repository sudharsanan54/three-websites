import type { Metadata } from "next";
import { MyDay } from "@/components/my-day";
import { ui, type Lang } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/my-day">): Promise<Metadata> {
  return { title: ui.myDay[(await params).lang as Lang] };
}

export default async function MyDayPage({ params }: PageProps<"/[lang]/my-day">) {
  const lang = (await params).lang as Lang;
  return (
    <div className="px-5 py-10 md:px-10">
      <h1 className="text-6xl font-extrabold md:text-8xl">{ui.myDay[lang]}</h1>
      <MyDay lang={lang} />
    </div>
  );
}
