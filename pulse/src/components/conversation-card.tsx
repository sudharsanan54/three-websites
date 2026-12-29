"use client";

import { useEffect, useState } from "react";
import { getBackend } from "@/lib/backend";
import type { Conversation, Message, Profile } from "@/lib/types";
import { Avatar } from "./avatar";

const clock = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" });
const day = new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short" });
function when(iso: string) {
  const d = new Date(iso);
  return (d.toDateString() === new Date().toDateString() ? clock : day).format(d);
}

type Summary = { last?: Message; members: Profile[]; onMap: string[] };

/** One conversation on the home screen: its last message, and who is on the map right now. */
export function ConversationCard({
  me,
  conversation: { id, title },
  mine,
  onOpen,
}: {
  me: Profile;
  conversation: Conversation;
  mine: boolean;
  onOpen(): void;
}) {
  const [summary, setSummary] = useState<Summary>();
  useEffect(() => {
    let live = true;
    const backend = getBackend();
    const load = () =>
      Promise.all([backend.messages(id, 1), backend.members(id), backend.shares(id)]).then(
        ([[last], members, shares]) => {
          if (live) setSummary({ last, members, onMap: shares.map((s) => s.userId) });
        },
        () => {}, // the card still opens the conversation, which reports errors
      );
    void load();
    const poll = setInterval(load, 30_000);
    return () => {
      live = false;
      clearInterval(poll);
    };
  }, [id]);

  const name = (userId: string) =>
    userId === me.id ? "You" : (summary?.members.find((m) => m.id === userId)?.name ?? "Former member");
  const onMap = [
    ...(mine ? ["You"] : []),
    ...(summary?.onMap ?? []).filter((u) => u !== me.id).map(name),
  ];
  const last = summary?.last;

  return (
    <button
      onClick={onOpen}
      className="block w-full rounded-2xl bg-paper px-5 py-5 text-left transition-colors hover:bg-petrol-soft md:px-6"
    >
      <span className="flex items-baseline justify-between gap-4">
        <span className="min-w-0 truncate text-2xl font-extrabold">{title}</span>
        {last && <time dateTime={last.createdAt} className="shrink-0 text-sm text-muted">{when(last.createdAt)}</time>}
      </span>
      <span className="mt-1 line-clamp-2 min-h-6 break-words">
        {last ? (
          <>
            <span className="font-semibold">{name(last.senderId)}:</span> {last.body}
          </>
        ) : (
          summary && "No messages yet"
        )}
      </span>
      <span className="mt-3 flex min-h-9 flex-wrap items-center justify-between gap-3">
        <span className="flex -space-x-2">
          {summary?.members.slice(0, 5).map((m) => <Avatar key={m.id} {...m} />)}
        </span>
        {onMap.length > 0 && (
          <span className="rounded-lg bg-live px-2.5 py-1 text-sm font-semibold">On the map: {onMap.join(", ")}</span>
        )}
      </span>
    </button>
  );
}
