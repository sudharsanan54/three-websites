import { mergeMessages } from "./messages";
import type { Backend, Conversation, Message, Profile, Share } from "./types";

/**
 * Used when Supabase isn't configured. Data lives in this browser's localStorage and
 * tabs talk over BroadcastChannel; nothing leaves the device. Identity is per tab, so
 * two tabs act as two people.
 */
type State = {
  profiles: Record<string, Profile>;
  conversations: Conversation[];
  members: Record<string, string[]>;
  messages: Message[];
  shares: Record<string, Share[]>;
};
type Event =
  | { type: "message"; message: Message }
  | { type: "shares" | "members"; conversationId: string }
  | { type: "typing" | "here" | "hello" | "bye"; conversationId: string; userId: string };

const KEY = "pulse-demo";
const ME = "pulse-demo-me";
const SAMPLE = "sample-room";

function seed(): State {
  const at = (min: number) => new Date(Date.now() - min * 60_000).toISOString();
  const say = (n: number, senderId: string, body: string, min: number): Message => ({
    id: `sample-${n}`,
    conversationId: SAMPLE,
    senderId,
    body,
    createdAt: at(min),
  });
  return {
    profiles: {
      "sample-meera": { id: "sample-meera", name: "Meera (sample)" },
      "sample-arun": { id: "sample-arun", name: "Arun (sample)" },
    },
    conversations: [{ id: SAMPLE, title: "Sunday ride", inviteCode: "SUNDAY" }],
    members: { [SAMPLE]: ["sample-meera", "sample-arun"] },
    messages: [
      say(1, "sample-meera", "Starting from the bridge at 6. Who's in?", 42),
      say(2, "sample-arun", "Me. Running ten minutes late, don't wait at the signal.", 38),
      say(3, "sample-meera", "Turn your location on when you leave and I'll slow down.", 36),
    ],
    shares: {},
  };
}

export function createDemoBackend(): Backend {
  const bus = new BroadcastChannel(KEY);
  const listeners = new Set<(e: Event) => void>();
  bus.onmessage = (e) => listeners.forEach((l) => l(e.data));
  const emit = (e: Event) => bus.postMessage(e);
  /** Also tells this tab, for changes the UI reloads from storage. */
  const emitAll = (e: Event) => {
    emit(e);
    listeners.forEach((l) => l(e));
  };

  const read = (): State => {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : seed();
  };
  const write = (change: (s: State) => void) => {
    const s = read();
    change(s);
    localStorage.setItem(KEY, JSON.stringify(s));
  };

  let authCb: (me: Profile | null) => void = () => {};
  const getMe = (): Profile | null => JSON.parse(sessionStorage.getItem(ME) ?? "null");
  const meId = () => {
    const me = getMe();
    if (!me) throw new Error("You're signed out. Sign in again.");
    return me.id;
  };

  return {
    mode: "demo",
    onAuth(cb) {
      authCb = cb;
      queueMicrotask(() => cb(getMe()));
      return () => {
        authCb = () => {};
      };
    },
    async signIn() {
      throw new Error("Demo mode has no accounts. Pick a name instead.");
    },
    async signUp(name) {
      const me = { id: crypto.randomUUID(), name };
      write((s) => {
        s.profiles[me.id] = me;
        s.members[SAMPLE].push(me.id);
      });
      sessionStorage.setItem(ME, JSON.stringify(me));
      emit({ type: "members", conversationId: SAMPLE });
      authCb(me);
      return "signed-in";
    },
    async signOut() {
      sessionStorage.removeItem(ME);
      authCb(null);
    },
    async conversations() {
      const id = meId();
      const s = read();
      return s.conversations.filter((c) => s.members[c.id].includes(id));
    },
    async create(title) {
      const id = crypto.randomUUID();
      const me = meId();
      write((s) => {
        s.conversations.push({ id, title, inviteCode: id.slice(0, 8).toUpperCase() });
        s.members[id] = [me];
      });
      return id;
    },
    async join(code) {
      const me = meId();
      const conv = read().conversations.find((c) => c.inviteCode === code.trim().toUpperCase());
      if (!conv) throw new Error("That invite code does not match a conversation");
      write((s) => {
        if (!s.members[conv.id].includes(me)) s.members[conv.id].push(me);
      });
      emit({ type: "members", conversationId: conv.id });
      return conv.id;
    },
    async leave(id) {
      const me = meId();
      write((s) => {
        s.members[id] = s.members[id].filter((m) => m !== me);
        s.shares[id] = (s.shares[id] ?? []).filter((x) => x.userId !== me);
      });
      emit({ type: "members", conversationId: id });
    },
    async members(id) {
      const s = read();
      return s.members[id].map((m) => s.profiles[m]);
    },
    async messages(id, limit = 200) {
      const all = read().messages.filter((m) => m.conversationId === id);
      return mergeMessages([], all).slice(-limit);
    },
    async send(message) {
      write((s) => {
        if (!s.messages.some((m) => m.id === message.id)) s.messages.push(message);
      });
      emit({ type: "message", message });
    },
    async shares(id) {
      return (read().shares[id] ?? []).filter((x) => Date.parse(x.expiresAt) > Date.now());
    },
    async saveShare(id, share, renew) {
      const me = meId();
      let saved = true;
      write((s) => {
        if (renew && !s.shares[id]?.some((x) => x.userId === me && x.expiresAt === share?.expiresAt)) {
          saved = false;
          return;
        }
        const others = (s.shares[id] ?? []).filter(
          (x) => x.userId !== me && Date.parse(x.expiresAt) > Date.now(),
        );
        s.shares[id] = share
          ? [...others, { ...share, userId: me, updatedAt: new Date().toISOString() }]
          : others;
      });
      if (saved) emitAll({ type: "shares", conversationId: id });
      return saved;
    },
    open(id, on) {
      const userId = meId();
      const online = new Set([userId]);
      const presence = () => on.onPresence([...online]);
      const listen = (e: Event) => {
        if (e.type === "message") {
          if (e.message.conversationId === id) on.onMessage(e.message);
          return;
        }
        if (e.conversationId !== id) return;
        if (e.type === "shares") on.onShares();
        else if (e.type === "members") on.onRefresh();
        else if (e.type === "typing") on.onTyping(e.userId);
        else if (e.type === "bye") {
          online.delete(e.userId);
          presence();
        } else if (e.type === "here" || e.type === "hello") {
          online.add(e.userId);
          presence();
          if (e.type === "hello") emit({ type: "here", conversationId: id, userId });
        }
      };
      listeners.add(listen);
      const bye = () => emit({ type: "bye", conversationId: id, userId });
      window.addEventListener("pagehide", bye);
      emit({ type: "hello", conversationId: id, userId });
      queueMicrotask(() => {
        on.onStatus(true);
        presence();
        on.onRefresh();
      });
      return {
        typing: () => emit({ type: "typing", conversationId: id, userId }),
        close: () => {
          listeners.delete(listen);
          window.removeEventListener("pagehide", bye);
          bye();
        },
      };
    },
  };
}
