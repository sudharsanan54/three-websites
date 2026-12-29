"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { getBackend } from "@/lib/backend";
import { LocationSharer, type SharerState } from "@/lib/location-sharer";
import { timeLeft } from "@/lib/messages";
import type { Conversation, Profile, Share } from "@/lib/types";
import { ChatRoom } from "./chat-room";
import { ConversationCard } from "./conversation-card";
import { SignIn } from "./sign-in";
import { useNow } from "./use-now";

export type Sharing = NonNullable<SharerState> & { conversationId: string };

// The open conversation lives in the address, so the browser's Back button closes it.
const watchHash = (cb: () => void) => {
  addEventListener("hashchange", cb);
  return () => removeEventListener("hashchange", cb);
};
const setOpenId = (id: string | null) => {
  location.hash = id ?? "";
};

export function PulseApp() {
  // undefined until the browser has checked for a session
  const [me, setMe] = useState<Profile | null>();
  useEffect(() => getBackend().onAuth(setMe), []);

  if (me === undefined) return <p className="p-8 text-muted">Opening Pulse…</p>;
  return (
    <div className="flex h-dvh flex-col">
      {getBackend().mode === "demo" && (
        <p className="bg-petrol px-4 py-2 text-sm text-white">
          <strong>Demo mode.</strong>{" "}
          <span className="max-md:hidden">Supabase isn&apos;t connected, so everything stays in this browser. </span>
          Open a second tab to chat as someone else.
        </p>
      )}
      {me ? <Workspace key={me.id} me={me} /> : <SignIn />}
    </div>
  );
}

function Workspace({ me }: { me: Profile }) {
  const backend = getBackend();
  const [conversations, setConversations] = useState<Conversation[]>();
  const openId = useSyncExternalStore(watchHash, () => location.hash.slice(1), () => "");
  const [error, setError] = useState("");
  const [sharing, setSharing] = useState<Sharing | null>(null);
  const [locationNote, setLocationNote] = useState("");
  // My position, still visible in a conversation because of another tab or an earlier visit.
  const [leftover, setLeftover] = useState<{ conversationId: string; expiresAt: string } | null>(null);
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

  const noteShares = useCallback(
    (conversationId: string, shares: Share[]) => {
      const mine = shares.find((s) => s.userId === me.id);
      setLeftover((l) =>
        mine ? { conversationId, expiresAt: mine.expiresAt } : l?.conversationId === conversationId ? null : l,
      );
    },
    [me.id],
  );

  useEffect(() => {
    (async () => {
      const list = await getBackend().conversations();
      setConversations(list);
      await Promise.all(list.map(async (c) => noteShares(c.id, await getBackend().shares(c.id))));
    })().catch((e: Error) => setError(e.message));
    return () => void sharer.current?.stop();
  }, [noteShares]);

  function startSharing(conversationId: string, minutes: number) {
    setLocationNote("");
    if (!navigator.geolocation) {
      setLocationNote("This browser can't provide a location.");
      return;
    }
    sharer.current = new LocationSharer(
      navigator.geolocation,
      (share, renew) => backend.saveShare(conversationId, share, renew),
      (state, note) => {
        setSharing(state && { ...state, conversationId });
        if (!state) setLeftover(null);
        setLocationNote(note ?? "");
      },
    );
    sharer.current.start(minutes);
  }
  async function stopSharing() {
    await sharer.current?.stop();
    if (!left) return;
    try {
      await backend.saveShare(left.conversationId, null);
      setLeftover(null);
    } catch (e) {
      setLocationNote((e as Error).message);
    }
  }

  const left = !sharing && leftover && Date.parse(leftover.expiresAt) > now ? leftover : null;
  const visible = sharing ?? left;
  const live = !!visible;
  // The phone's own status bar turns orange too.
  useEffect(() => {
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", live ? "#ff8a1f" : "#e4eaec");
  }, [live]);
  const current = conversations?.find((c) => c.id === openId);
  const sharedWith = conversations?.find((c) => c.id === visible?.conversationId);

  return (
    <div data-live={live} className="frame flex min-h-0 flex-1 flex-col md:p-2.5 md:pt-0">
      <div className="flex min-h-14 flex-wrap items-center gap-x-5 gap-y-1 px-4 py-1.5 md:px-3">
        <p className={`text-xl font-black ${live ? "max-md:hidden" : ""}`}>Pulse</p>
        <p role="status" className="min-w-0 flex-1 text-sm leading-snug md:text-base">
          {sharing ? (
            <>
              <strong>{sharing.confirmed ? "Your location is on." : "Finding your location."}</strong>{" "}
              <span className="max-md:hidden">Shared with everyone in </span>
              {sharedWith?.title}. {timeLeft(sharing.expiresAt, now)}.
            </>
          ) : left ? (
            <>
              <strong>Your last position is still visible</strong> to everyone in {sharedWith?.title}.{" "}
              {timeLeft(left.expiresAt, now)}.
            </>
          ) : (
            "Your location is off."
          )}
        </p>
        {visible && (
          <button onClick={stopSharing} className="btn bg-ink text-white">
            Stop sharing
          </button>
        )}
      </div>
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
          noteShares={noteShares}
          onLeave={async () => {
            if (visible?.conversationId === current.id) await stopSharing();
            await backend.leave(current.id);
            setOpenId(null);
            await reload();
          }}
        />
      ) : !conversations && openId && !error ? (
        <main className="flex-1 bg-panel md:rounded-2xl" />
      ) : (
        <main className="min-h-0 flex-1 overflow-y-auto bg-panel px-5 py-8 md:rounded-2xl md:px-12 md:py-12">
          <div className="mx-auto grid max-w-5xl gap-12 lg:grid-cols-[1fr_20rem]">
            <section>
              <h1 className="text-4xl font-black tracking-tight md:text-5xl">Hello, {me.name}</h1>
              {error && <p role="alert" className="mt-4 text-error">{error}</p>}
              {conversations?.length === 0 && (
                <p className="mt-6 text-lg text-muted">
                  No conversations yet. Start one, or join with a code someone sent you.
                </p>
              )}
              <nav aria-label="Conversations" className="mt-8 space-y-2">
                {conversations?.map((c) => (
                  <ConversationCard
                    key={c.id}
                    me={me}
                    conversation={c}
                    mine={visible?.conversationId === c.id}
                    onOpen={() => setOpenId(c.id)}
                  />
                ))}
              </nav>
            </section>
            <aside className="space-y-6">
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
              <button
                className="py-2 text-muted underline underline-offset-4 hover:text-ink"
                onClick={async () => {
                  await stopSharing();
                  await backend.signOut();
                }}
              >
                Sign out
              </button>
            </aside>
          </div>
        </main>
      )}
    </div>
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
      <label className="font-semibold">
        {label}
        <span className="mt-1 flex gap-2">
          <input
            className="field min-w-0"
            value={value}
            maxLength={maxLength}
            autoComplete="off"
            spellCheck={false}
            onChange={(e) => setValue(e.target.value)}
          />
          <button className="btn btn-quiet" disabled={!value.trim()}>
            {action}
          </button>
        </span>
      </label>
      {error && <p role="alert" className="mt-1 text-sm text-error">{error}</p>}
    </form>
  );
}
