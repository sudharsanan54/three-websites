"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { getBackend } from "@/lib/backend";
import { ago, timeLeft } from "@/lib/messages";
import type { Profile, Share } from "@/lib/types";
import type { Sharing } from "./pulse-app";
import { useNow } from "./use-now";

const LiveMap = dynamic(() => import("./live-map"), { ssr: false });

const DURATIONS = [
  { minutes: 15, label: "15 min" },
  { minutes: 60, label: "1 hour" },
  { minutes: 480, label: "8 hours" },
];

export function LocationPanel({
  className,
  me,
  conversationId,
  shares,
  sharing,
  locationNote,
  nameOf,
  onStart,
  onStop,
  onClose,
}: {
  className: string;
  me: Profile;
  conversationId: string;
  shares: Share[];
  sharing: Sharing | null;
  locationNote: string;
  nameOf(userId: string): string;
  onStart(minutes: number): void;
  onStop(): Promise<void>;
  onClose(): void;
}) {
  const [minutes, setMinutes] = useState(15);
  const [error, setError] = useState("");
  const now = useNow();
  const active = shares.filter((s) => Date.parse(s.expiresAt) > now);
  const here = sharing?.conversationId === conversationId;
  // A row of mine with no sharer in this tab came from another tab or an earlier visit.
  const elsewhere = !here && active.some((s) => s.userId === me.id);

  const on = here || elsewhere;

  async function toggle() {
    setError("");
    if (!on) return onStart(minutes);
    try {
      if (here) await onStop();
      else await getBackend().saveShare(conversationId, null);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <section
      aria-label="Live locations"
      className={`${className} relative min-w-0 flex-1 flex-col overflow-hidden bg-petrol-soft md:rounded-2xl`}
    >
      <button className="btn m-3 shrink-0 self-start bg-panel lg:hidden" onClick={onClose}>
        Back to chat
      </button>
      <div className="relative min-h-0 flex-1">
        {active.length ? (
          <LiveMap
            pins={active.map((s) => ({
              id: s.userId,
              label: s.userId === me.id ? "You" : nameOf(s.userId),
              me: s.userId === me.id,
              lat: s.lat,
              lng: s.lng,
            }))}
          />
        ) : (
          <div className="flex h-full flex-col justify-center px-6 lg:pb-40 lg:pl-16">
            <h2 className="max-w-[14ch] text-4xl font-black leading-[1.05] tracking-tight xl:text-6xl">
              Nobody is on the map.
            </h2>
            <p className="mt-4 max-w-[38ch] text-lg">
              When someone in this conversation turns their location on, they appear here.
            </p>
          </div>
        )}
      </div>
      <div className="max-h-[60%] shrink-0 space-y-4 overflow-y-auto bg-panel p-5 lg:absolute lg:bottom-4 lg:left-4 lg:w-[25rem] lg:rounded-2xl">
        {active.length > 0 && (
          <ul className="space-y-2">
            {active.map((s) => (
              <li key={s.userId} className="flex justify-between gap-3">
                <span className="min-w-0 truncate font-bold">{s.userId === me.id ? "You" : nameOf(s.userId)}</span>
                <span className="shrink-0 text-right text-sm tabular-nums text-muted">
                  {ago(s.updatedAt, now)}, within {Math.max(1, Math.round(s.accuracy))}&nbsp;m
                  <br />
                  {timeLeft(s.expiresAt, now)}
                </span>
              </li>
            ))}
          </ul>
        )}
        {(locationNote || error) && (
          <p role="alert" className="text-error">{error || locationNote}</p>
        )}
        {sharing && !here ? (
          <p>You&apos;re sharing in another conversation. Stop that first to share here.</p>
        ) : (
          <>
            {!on && (
              <fieldset className="flex gap-1 rounded-xl bg-paper p-1">
                <legend className="sr-only">How long to share</legend>
                {DURATIONS.map((d) => (
                  <label
                    key={d.minutes}
                    className="flex min-h-11 flex-1 cursor-pointer items-center justify-center rounded-lg font-semibold has-checked:bg-panel has-checked:ring-2 has-checked:ring-ink has-focus-visible:outline-3 has-focus-visible:outline-offset-2"
                  >
                    <input
                      type="radio"
                      name="duration"
                      className="sr-only"
                      checked={minutes === d.minutes}
                      onChange={() => setMinutes(d.minutes)}
                    />
                    {d.label}
                  </label>
                ))}
              </fieldset>
            )}
            <button
              role="switch"
              aria-checked={on}
              onClick={toggle}
              className="flex min-h-14 w-full items-center justify-between gap-4 rounded-xl text-left text-xl font-extrabold aria-checked:bg-live aria-checked:px-4"
            >
              Share my location
              <span className="switch text-4xl" />
            </button>
            <p className="text-sm text-muted">
              {elsewhere
                ? "Still on from another tab or an earlier visit. Switch it off here."
                : on
                  ? "Everyone in this conversation can see where you are."
                  : "Off. If you turn it on, everyone in this conversation sees where you are until the time runs out or you stop."}
            </p>
          </>
        )}
      </div>
    </section>
  );
}
