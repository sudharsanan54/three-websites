"use client";

import { useEffect, useState } from "react";
import type { Strap, Watch } from "@/lib/catalogue";
import { WatchFace, type Hands } from "./watch-face";

/** A watch showing the visitor's actual time. Ticks once a second. */
export function LiveWatch({ watch, ...rest }: { watch: Watch; strap?: Strap; className?: string; style?: React.CSSProperties }) {
  const [hands, setHands] = useState<Hands>();
  useEffect(() => {
    const tick = () => {
      const d = new Date();
      const s = d.getSeconds();
      const m = d.getMinutes() + s / 60;
      setHands({ hour: ((d.getHours() % 12) + m / 60) * 30, minute: m * 6, second: s * 6 });
    };
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, []);
  return <WatchFace watch={watch} hands={hands} {...rest} />;
}
