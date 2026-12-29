"use client";

import { useEffect, useRef, useState } from "react";
import { getBackend } from "@/lib/backend";
import { mergeMessages } from "@/lib/messages";
import type { Conversation, Message, Profile, Room, Share } from "@/lib/types";
import { Avatar } from "./avatar";
import { LocationPanel } from "./location-panel";
import type { Sharing } from "./pulse-app";

const time = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" });

type Props = {
  me: Profile;
  conversation: Conversation;
  sharing: Sharing | null;
  locationNote: string;
  onStart(minutes: number): void;
  onStop(): Promise<void>;
  onBack(): void;
  noteShares(conversationId: string, shares: Share[]): void;
  onLeave(): Promise<void>;
};

export function ChatRoom({ me, conversation, onBack, onLeave, noteShares, ...location }: Props) {
  const { id } = conversation;
  const [messages, setMessages] = useState<Message[]>();
  const [members, setMembers] = useState<Profile[]>([]);
  const [online, setOnline] = useState<string[]>([]);
  const [shares, setShares] = useState<Share[]>();
  const [typing, setTyping] = useState<string | null>(null);
  const [connected, setConnected] = useState(true);
  const [failed, setFailed] = useState<Set<string>>(new Set());
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [showMap, setShowMap] = useState(false);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (shares) noteShares(id, shares);
  }, [id, shares, noteShares]);
  const room = useRef<Room | null>(null);
  const lastTyping = useRef(0);
  const list = useRef<HTMLOListElement>(null);
  const pinned = useRef(true);

  useEffect(() => {
    const backend = getBackend();
    let live = true;
    let typingTimer: ReturnType<typeof setTimeout>;
    const guard = (p: Promise<void>) =>
      p.catch((e: Error) => {
        if (live) setError(e.message);
      });
    const loadShares = () =>
      guard(backend.shares(id).then((s) => (live ? setShares(s) : undefined)));
    const refresh = () => {
      void guard(
        Promise.all([backend.members(id), backend.messages(id)]).then(([m, history]) => {
          if (!live) return;
          setMembers(m);
          setMessages((current) => mergeMessages(current ?? [], history));
          setError("");
        }),
      );
      void loadShares();
    };
    room.current = backend.open(id, {
      onMessage(m) {
        setMessages((current) => mergeMessages(current ?? [], [m]));
        setTyping((t) => (t === m.senderId ? null : t));
      },
      onRefresh: refresh,
      onShares: () => void loadShares(),
      onPresence: setOnline,
      onTyping(userId) {
        setTyping(userId);
        clearTimeout(typingTimer);
        typingTimer = setTimeout(() => setTyping(null), 3000);
      },
      onStatus: setConnected,
    });
    refresh();
    // Expiry isn't an event, so check for it.
    const poll = setInterval(loadShares, 30_000);
    return () => {
      live = false;
      clearTimeout(typingTimer);
      clearInterval(poll);
      room.current?.close();
    };
  }, [id]);

  useEffect(() => {
    if (pinned.current) list.current?.scrollTo({ top: list.current.scrollHeight });
  }, [messages, showMap]);

  async function send(message: Message) {
    setMessages((m) => mergeMessages(m ?? [], [message]));
    setFailed((f) => new Set([...f].filter((x) => x !== message.id)));
    try {
      await getBackend().send(message);
    } catch {
      setFailed((f) => new Set(f).add(message.id));
    }
  }
  function submit() {
    const body = draft.trim();
    if (!body) return;
    setDraft("");
    pinned.current = true;
    void send({
      id: crypto.randomUUID(),
      conversationId: id,
      senderId: me.id,
      body,
      createdAt: new Date().toISOString(),
    });
  }

  const nameOf = (userId: string) => members.find((m) => m.id === userId)?.name ?? "Former member";
  const others = online.filter((u) => u !== me.id && members.some((m) => m.id === u));

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col lg:flex-row lg:gap-2.5">
      <div role="group" aria-label="View" className="flex gap-1 px-2 pb-2 lg:hidden">
        {[false, true].map((map) => (
          <button
            key={String(map)}
            aria-pressed={showMap === map}
            onClick={() => setShowMap(map)}
            className="min-h-11 flex-1 rounded-xl font-semibold hover:bg-panel/50 aria-pressed:bg-panel"
          >
            {map ? `Map${shares?.length ? ` (${shares.length})` : ""}` : "Chat"}
          </button>
        ))}
      </div>
      <main className={`${showMap ? "hidden lg:flex" : "flex"} min-w-0 flex-1 flex-col bg-panel [--gutter:max(1rem,calc(50%-23rem))] md:rounded-2xl ${shares?.length ? "lg:max-w-[32rem]" : ""}`}>
        <header className="flex items-center gap-2 border-b border-line px-3 py-3 md:px-5">
          <button className="btn btn-quiet" onClick={onBack}>
            Back
          </button>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-xl font-extrabold">{conversation.title}</h1>
            <p className="truncate text-sm text-muted">
              {others.length ? `${others.map(nameOf).join(", ")} online` : "No one else is online"}
            </p>
          </div>
          <button className="btn btn-quiet" popoverTarget="details">
            Details
          </button>
          {/* A native popover closes on Escape or a click outside by itself. */}
          <div
            id="details"
            popover="auto"
            role="dialog"
            aria-labelledby="details-title"
            className="sheet m-auto w-[min(26rem,calc(100vw-2rem))] rounded-2xl bg-panel p-6 text-ink backdrop:bg-ink/50"
          >
            <div className="space-y-6">
              <div className="flex items-start justify-between gap-4">
                <h2 id="details-title" className="min-w-0 break-words text-2xl font-extrabold">{conversation.title}</h2>
                <button className="btn btn-quiet" popoverTarget="details" popoverTargetAction="hide">
                  Close
                </button>
              </div>
              <div>
                <h3 className="font-semibold">Invite code</h3>
                <code className="mt-1 block select-all break-all rounded-lg bg-paper p-3">
                  {conversation.inviteCode}
                </code>
                <p className="mt-2 text-sm text-muted">Anyone with this code can join and read the history.</p>
                <button
                  className="btn btn-primary mt-3 w-full"
                  onClick={() =>
                    navigator.clipboard.writeText(conversation.inviteCode).then(
                      () => setCopied(true),
                      () => {}, // blocked: the code above can still be selected
                    )
                  }
                >
                  {copied ? "Copied" : "Copy invite code"}
                </button>
              </div>
              <div>
                <h3 className="font-semibold">Members</h3>
                <ul className="mt-1 max-h-40 overflow-y-auto overscroll-contain">
                  {members.map((m) => (
                    <li key={m.id} className="flex items-center gap-3 py-1">
                      <Avatar {...m} online={online.includes(m.id)} />
                      <span className="min-w-0 flex-1 truncate">{m.id === me.id ? `${m.name} (you)` : m.name}</span>
                      {online.includes(m.id) && <span className="text-muted">Online</span>}
                    </li>
                  ))}
                </ul>
              </div>
              <button
                className="btn w-full border border-error text-error"
                onClick={() => {
                  if (confirm(`Leave ${conversation.title}? You'll need the invite code to come back.`))
                    onLeave().catch((e: Error) => setError(e.message));
                }}
              >
                Leave conversation
              </button>
            </div>
          </div>
        </header>

        {(!connected || error) && (
          <p role="alert" className="bg-error px-5 py-2 text-sm text-white">
            {error || "Connection lost. Reconnecting…"}
          </p>
        )}

        <ol
          ref={list}
          aria-live="polite"
          aria-label="Messages"
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-(--gutter) py-5 [scrollbar-gutter:stable]"
          onScroll={(e) => {
            const el = e.currentTarget;
            pinned.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
          }}
        >
          {messages?.length === 0 && (
            <li className="text-muted">Nothing here yet. Send the first message.</li>
          )}
          {messages?.map((m, i) => {
            const mine = m.senderId === me.id;
            const first = messages[i - 1]?.senderId !== m.senderId;
            return (
              <li key={m.id} className={`relative flex flex-col ${mine ? "from-me items-end" : "from-them items-start pl-12"} ${first ? "mt-5" : "mt-1"}`}>
                {first && !mine && (
                  <span className="absolute left-0 top-0.5">
                    <Avatar id={m.senderId} name={nameOf(m.senderId)} online={online.includes(m.senderId)} />
                  </span>
                )}
                {first && (
                  <p className="mb-1 text-sm text-muted">
                    {!mine && <span className="font-semibold text-ink">{nameOf(m.senderId)} </span>}
                    <time dateTime={m.createdAt}>{time.format(new Date(m.createdAt))}</time>
                  </p>
                )}
                <p
                  className={`max-w-[min(85%,38rem)] whitespace-pre-wrap break-words rounded-2xl px-4 py-2 leading-relaxed ${mine ? "rounded-br-sm bg-petrol text-white" : "rounded-bl-sm bg-paper"}`}
                >
                  {m.body}
                </p>
                {failed.has(m.id) && (
                  <button className="py-1 text-sm text-error underline" onClick={() => void send(m)}>
                    Not sent. Try again
                  </button>
                )}
              </li>
            );
          })}
        </ol>

        <p className="h-6 px-(--gutter) text-sm text-muted" aria-live="polite">
          {typing && `${nameOf(typing)} is typing…`}
        </p>
        <form
          className="flex items-end gap-2 px-(--gutter) pb-3 md:pb-5"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <textarea
            aria-label="Message"
            name="message"
            autoComplete="off"
            placeholder="Write a message…"
            rows={1}
            maxLength={4000}
            value={draft}
            className="field max-h-40 resize-none [field-sizing:content]"
            onChange={(e) => {
              setDraft(e.target.value);
              if (Date.now() - lastTyping.current > 2000) {
                lastTyping.current = Date.now();
                room.current?.typing();
              }
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                if (!e.repeat) submit();
              }
            }}
          />
          <button className="btn btn-primary" disabled={!draft.trim()}>
            Send
          </button>
        </form>
      </main>
      <LocationPanel
        {...location}
        className={showMap ? "flex" : "hidden lg:flex"}
        me={me}
        conversationId={id}
        open={!!shares?.length}
        shares={shares ?? []}
        nameOf={nameOf}
      />
    </div>
  );
}
