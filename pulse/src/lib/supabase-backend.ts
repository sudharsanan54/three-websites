import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Backend, Message, Profile } from "./types";

type MessageRow = {
  id: string;
  conversation_id: string;
  sender_id: string;
  body: string;
  created_at: string;
};
const toMessage = (r: MessageRow): Message => ({
  id: r.id,
  conversationId: r.conversation_id,
  senderId: r.sender_id,
  body: r.body,
  createdAt: r.created_at,
});

function must<T>({ data, error }: { data: T; error: { message: string } | null }) {
  if (error) throw new Error(error.message);
  return data as NonNullable<T>;
}

export function createSupabaseBackend(url: string, anonKey: string): Backend {
  const db: SupabaseClient = createClient(url, anonKey);
  let me: Profile | null = null;
  const requireMe = () => {
    if (!me) throw new Error("You're signed out. Sign in again.");
    return me;
  };

  return {
    mode: "live",

    onAuth(cb) {
      let delivered: string | undefined;
      const { data } = db.auth.onAuthStateChange((_event, session) => {
        const user = session?.user;
        if (user && delivered === user.id) return; // token refresh
        if (!user) {
          me = null;
          delivered = undefined;
          cb(null);
          return;
        }
        delivered = user.id;
        // supabase-js holds a lock during this callback, so query after it returns.
        setTimeout(async () => {
          const { data: row } = await db
            .from("profiles")
            .select("id, display_name")
            .eq("id", user.id)
            .maybeSingle();
          me = { id: user.id, name: row?.display_name ?? "You" };
          cb(me);
        }, 0);
      });
      return () => data.subscription.unsubscribe();
    },
    async signIn(email, password) {
      const { error } = await db.auth.signInWithPassword({ email, password });
      if (error) throw new Error(error.message);
    },
    async signUp(name, email, password) {
      const { data, error } = await db.auth.signUp({
        email,
        password,
        options: { data: { display_name: name } },
      });
      if (error) throw new Error(error.message);
      return data.session ? "signed-in" : "confirm-email";
    },
    async signOut() {
      const { error } = await db.auth.signOut({ scope: "local" });
      if (error) throw new Error(error.message);
    },

    async conversations() {
      const rows = must(
        await db.from("conversations").select("id, title, invite_code").order("created_at"),
      );
      return rows.map((r) => ({ id: r.id, title: r.title, inviteCode: r.invite_code }));
    },
    async create(title) {
      return must(await db.rpc("create_conversation", { title }));
    },
    async join(code) {
      return must(await db.rpc("join_conversation", { code }));
    },
    async leave(id) {
      const { error } = await db
        .from("conversation_members")
        .delete()
        .eq("conversation_id", id)
        .eq("user_id", requireMe().id);
      if (error) throw new Error(error.message);
    },
    async members(id) {
      const rows = must(
        await db
          .from("conversation_members")
          .select("profiles!inner(id, display_name)")
          .eq("conversation_id", id)
          .returns<{ profiles: { id: string; display_name: string } }[]>(),
      );
      return rows.map(({ profiles: p }) => ({ id: p.id, name: p.display_name }));
    },
    async messages(id, limit = 200) {
      const rows = must(
        await db
          .from("messages")
          .select("id, conversation_id, sender_id, body, created_at")
          .eq("conversation_id", id)
          .order("created_at", { ascending: false })
          .limit(limit),
      );
      return (rows as MessageRow[]).map(toMessage);
    },
    async send(m) {
      const { error } = await db.from("messages").insert({
        id: m.id,
        conversation_id: m.conversationId,
        sender_id: m.senderId,
        body: m.body,
      });
      // 23505: a retry of a message that did arrive.
      if (error && error.code !== "23505") throw new Error(error.message);
    },
    async shares(id) {
      const rows = must(
        await db
          .from("location_shares")
          .select("user_id, lat, lng, accuracy, expires_at, updated_at")
          .eq("conversation_id", id)
          .gt("expires_at", new Date().toISOString()),
      );
      return rows.map((r) => ({
        userId: r.user_id,
        lat: r.lat,
        lng: r.lng,
        accuracy: r.accuracy ?? 0,
        expiresAt: r.expires_at,
        updatedAt: r.updated_at,
      }));
    },
    async saveShare(id, share, renew) {
      const row = {
        lat: share?.lat ?? null,
        lng: share?.lng ?? null,
        accuracy: share?.accuracy ?? null,
        expires_at: share?.expiresAt ?? null,
      };
      const keys = { conversation_id: id, user_id: requireMe().id };
      if (share && renew) {
        const { data, error } = await db
          .from("location_shares")
          .update(row)
          .match({ ...keys, expires_at: share.expiresAt })
          .select("user_id");
        if (error) throw new Error(error.message);
        return data.length > 0;
      }
      const { error } = share
        ? await db.from("location_shares").upsert({ ...keys, ...row })
        : await db.from("location_shares").update(row).match(keys);
      if (error) throw new Error(error.message);
      return true;
    },

    open(id, on) {
      const user = requireMe();
      const filter = `conversation_id=eq.${id}`;
      const channel = db.channel(id, {
        config: { private: true, presence: { key: user.id } },
      });
      channel
        .on("postgres_changes", { event: "INSERT", schema: "public", table: "messages", filter }, (p) =>
          on.onMessage(toMessage(p.new as MessageRow)),
        )
        .on("postgres_changes", { event: "*", schema: "public", table: "location_shares", filter }, () =>
          on.onShares(),
        )
        .on("presence", { event: "sync" }, () => {
          on.onPresence(Object.keys(channel.presenceState()));
          on.onRefresh(); // someone may have just joined
        })
        .on("broadcast", { event: "typing" }, ({ payload }) => on.onTyping(payload.userId))
        .subscribe((status) => {
          const connected = status === "SUBSCRIBED";
          on.onStatus(connected);
          if (connected) {
            void channel.track({});
            on.onRefresh(); // pick up anything missed while disconnected
          }
        });
      return {
        typing: () =>
          void channel.send({ type: "broadcast", event: "typing", payload: { userId: user.id } }),
        close: () => void db.removeChannel(channel),
      };
    },
  };
}
