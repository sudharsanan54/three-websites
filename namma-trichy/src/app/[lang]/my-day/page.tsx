import type { Metadata } from "next";
import { Board } from "@/components/board";
import { MyDay } from "@/components/my-day";
import { ui, type Lang } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/my-day">): Promise<Metadata> {
  return { title: ui.myDay[(await params).lang as Lang] };
}

export default async function MyDayPage({ params }: PageProps<"/[lang]/my-day">) {
  const lang = (await params).lang as Lang;
  return (
    <>
      <Board text={ui.myDay} lang={lang} />
      <div className="mx-auto max-w-5xl px-5 py-12 md:px-10">
      <MyDay lang={lang} />
      </div>
    </>
  );
}
