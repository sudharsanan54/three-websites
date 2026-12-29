import { Stage } from "@/components/stage";
import { WatchRow } from "@/components/watch-row";

export default function Home() {
  return (
    <>
      <Stage />
      <section id="watches" className="px-5 py-16 md:px-10 md:py-24">
        <h2 className="mb-10 max-w-[20ch] font-display text-4xl leading-tight md:text-6xl">
          Side by side, drawn to scale
        </h2>
        <WatchRow />
      </section>
    </>
  );
}
