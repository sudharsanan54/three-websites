"use client";

import { useEffect, useRef, useState } from "react";
import { getBackend } from "@/lib/backend";
import { LocationSharer, type SharerState } from "@/lib/location-sharer";
import { timeLeft } from "@/lib/messages";
import type { Conversation, Profile } from "@/lib/types";
import { ChatRoom } from "./chat-room";
import { SignIn } from "./sign-in";
import { useNow } from "./use-now";

export type Sharing = NonNullable<SharerState> & { conversationId: string };

export function PulseApp() {
  // undefined until the browser has checked for a session
  const [me, setMe] = useState<Profile | null>();
  useEffect(() => getBackend().onAuth(setMe), []);

  if (me === undefined) return <p className="p-8 text-muted">Opening Pulse…</p>;
  return (
    <div className="flex h-dvh flex-col">
      {getBackend().mode === "demo" && (
        <p className="border-b border-line bg-moss-soft px-4 py-2 text-sm">
          <strong>Demo mode.</strong> Supabase isn&apos;t connected, so everything stays in this
          browser. Open a second tab to chat as someone else.
        </p>
      )}
      {me ? <Workspace key={me.id} me={me} /> : <SignIn />}
    </div>
  );
}

function Workspace({ me }: { me: Profile }) {
  const backend = getBackend();
  const [conversations, setConversations] = useState<Conversation[]>();
  const [openId, setOpenId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [sharing, setSharing] = useState<Sharing | null>(null);
  const [locationNote, setLocationNote] = useState("");
  const sharer = useRef<LocationSharer | null>(null);
  const now = useNow();

  async function reload(open?: string) {
    try {
      setConversations(await backend.conversations());
      if (open) setOpenId(open);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  useEffect(() => {
    getBackend()
      .conversations()
      .then(setConversations, (e: Error) => setError(e.message));
    return () => void sharer.current?.stop();
  }, []);

  function startSharing(conversationId: string, minutes: number) {
    setLocationNote("");
    if (!navigator.geolocation) {
      setLocationNote("This browser can't provide a location.");
      return;
    }
    sharer.current = new LocationSharer(
      navigator.geolocation,
      (share) => backend.saveShare(conversationId, share),
      (state, note) => {
        setSharing(state && { ...state, conversationId });
        setLocationNote(note ?? "");
      },
    );
    sharer.current.start(minutes);
  }
  const stopSharing = async () => sharer.current?.stop();

  const current = conversations?.find((c) => c.id === openId);
  const sharedWith = conversations?.find((c) => c.id === sharing?.conversationId);

  return (
    <>
      {sharing && (
        <div role="status" className="flex items-center gap-3 bg-live px-4 py-2 text-white">
          <p className="flex-1 text-sm">
            <strong>
              {sharing.confirmed ? "Sharing your location" : "Finding your location"}
            </strong>{" "}
            with everyone in {sharedWith?.title}. {timeLeft(sharing.expiresAt, now)}.
          </p>
          <button
            onClick={stopSharing}
            className="min-h-9 rounded-md bg-white px-4 text-sm font-semibold text-live"
          >
            Stop sharing
          </button>
        </div>
      )}
      <div className="flex min-h-0 flex-1">
        <aside
          className={`${current ? "hidden md:flex" : "flex"} w-full flex-col border-r border-line md:w-72 lg:w-80`}
        >
          <header className="flex items-center justify-between px-5 pb-3 pt-5">
            <h1 className="text-2xl font-bold">Pulse</h1>
            <button
              className="py-2 text-sm text-muted underline underline-offset-4 hover:text-ink"
              onClick={async () => {
                await stopSharing();
                await backend.signOut();
              }}
            >
              Sign out {me.name}
            </button>
          </header>
          <nav aria-label="Conversations" className="min-h-0 flex-1 overflow-y-auto px-3">
            {conversations?.length === 0 && (
              <p className="px-2 py-4 text-muted">
                No conversations yet. Start one below, or join with a code someone sent you.
              </p>
            )}
            {conversations?.map((c) => (
              <button
                key={c.id}
                aria-current={c.id === openId}
                onClick={() => setOpenId(c.id)}
                className="flex min-h-12 w-full items-center justify-between rounded-md px-3 text-left font-medium hover:bg-moss-soft aria-[current=true]:bg-moss aria-[current=true]:text-white"
              >
                <span className="truncate">{c.title}</span>
                {sharing?.conversationId === c.id && (
                  <span className="rounded bg-live px-2 py-0.5 text-xs text-white">Sharing</span>
                )}
              </button>
            ))}
          </nav>
          <div className="space-y-3 border-t border-line p-4">
            {error && <p role="alert" className="text-sm text-live">{error}</p>}
            <InlineForm
              label="New conversation"
              action="Start"
              maxLength={60}
              onSubmit={async (title) => reload(await backend.create(title))}
            />
            <InlineForm
              label="Invite code"
              action="Join"
              maxLength={40}
              onSubmit={async (code) => reload(await backend.join(code))}
            />
          </div>
        </aside>
        {current ? (
          <ChatRoom
            key={current.id}
            me={me}
            conversation={current}
            sharing={sharing}
            locationNote={locationNote}
            onStart={(minutes) => startSharing(current.id, minutes)}
            onStop={stopSharing}
            onBack={() => setOpenId(null)}
            onLeave={async () => {
              if (sharing?.conversationId === current.id) await stopSharing();
              await backend.leave(current.id);
              setOpenId(null);
              await reload();
            }}
          />
        ) : (
          <main className="hidden flex-1 place-items-center p-8 text-muted md:grid">
            <p>Pick a conversation to open it.</p>
          </main>
        )}
      </div>
    </>
  );
}

function InlineForm({
  label,
  action,
  maxLength,
  onSubmit,
}: {
  label: string;
  action: string;
  maxLength: number;
  onSubmit: (value: string) => Promise<void>;
}) {
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setError("");
        try {
          await onSubmit(value.trim());
          setValue("");
        } catch (err) {
          setError((err as Error).message);
        }
      }}
    >
      <label className="text-sm font-medium">
        {label}
        <span className="mt-1 flex gap-2">
          <input
            className="field min-w-0"
            value={value}
            maxLength={maxLength}
            onChange={(e) => setValue(e.target.value)}
          />
          <button className="btn btn-quiet" disabled={!value.trim()}>
            {action}
          </button>
        </span>
      </label>
      {error && <p role="alert" className="mt-1 text-sm text-live">{error}</p>}
    </form>
  );
}
