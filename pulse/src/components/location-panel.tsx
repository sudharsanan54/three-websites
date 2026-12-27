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

  return (
    <section
      aria-label="Live locations"
      className={`${className} w-full flex-col border-l border-line bg-panel lg:w-[24rem]`}
    >
      <div className="flex items-center justify-between px-5 pt-4 lg:hidden">
        <h2 className="text-lg font-bold">Live locations</h2>
        <button className="btn btn-quiet" onClick={onClose}>
          Back to chat
        </button>
      </div>
      <div className="relative m-4 min-h-56 flex-1 overflow-hidden rounded-md border border-line bg-moss-soft">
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
          <p className="grid h-full place-items-center p-8 text-center text-muted">
            No one is sharing a location in this conversation.
          </p>
        )}
      </div>
      {active.length > 0 && (
        <ul className="px-5 text-sm">
          {active.map((s) => (
            <li key={s.userId} className="flex justify-between gap-3 border-b border-line py-2">
              <span className="font-medium">{s.userId === me.id ? "You" : nameOf(s.userId)}</span>
              <span className="text-right text-muted">
                {ago(s.updatedAt, now)}, within {Math.max(1, Math.round(s.accuracy))} m
                <br />
                {timeLeft(s.expiresAt, now)}
              </span>
            </li>
          ))}
        </ul>
      )}
      <div className="space-y-3 p-5">
        {(locationNote || error) && (
          <p role="alert" className="text-sm text-live">{error || locationNote}</p>
        )}
        {here || elsewhere ? (
          <>
            {elsewhere && (
              <p className="text-sm">
                Your location is still on here, from another tab or an earlier visit.
              </p>
            )}
            <button
              className="btn btn-live w-full"
              onClick={async () => {
                setError("");
                try {
                  if (here) await onStop();
                  else await getBackend().saveShare(conversationId, null);
                } catch (e) {
                  setError((e as Error).message);
                }
              }}
            >
              Stop sharing
            </button>
          </>
        ) : sharing ? (
          <p className="text-sm text-muted">
            You&apos;re sharing in another conversation. Stop that first to share here.
          </p>
        ) : (
          <>
            <p className="text-sm">
              <strong>Your location is off.</strong> If you turn it on, everyone in this
              conversation sees it until the time runs out or you stop.
            </p>
            <fieldset className="flex gap-2">
              <legend className="sr-only">How long to share</legend>
              {DURATIONS.map((d) => (
                <label
                  key={d.minutes}
                  className="btn flex-1 cursor-pointer border border-line px-2 text-sm has-checked:border-ink has-checked:bg-ink has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-moss"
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
            <button className="btn btn-primary w-full" onClick={() => onStart(minutes)}>
              Share my location
            </button>
          </>
        )}
      </div>
    </section>
  );
}
