export type Profile = { id: string; name: string };
export type Conversation = { id: string; title: string; inviteCode: string };
export type Message = {
  id: string;
  conversationId: string;
  senderId: string;
  body: string;
  createdAt: string;
};
export type Position = { lat: number; lng: number; accuracy: number };
export type Share = Position & { userId: string; expiresAt: string; updatedAt: string };

export type RoomHandlers = {
  onMessage(message: Message): void;
  /** Something changed or the connection came back: reload members, messages and shares. */
  onRefresh(): void;
  onShares(): void;
  onPresence(onlineUserIds: string[]): void;
  onTyping(userId: string): void;
  onStatus(connected: boolean): void;
};
export type Room = { typing(): void; close(): void };

/** Implemented by Supabase (live) and by browser storage (demo). */
export interface Backend {
  mode: "live" | "demo";
  onAuth(cb: (me: Profile | null) => void): () => void;
  signIn(email: string, password: string): Promise<void>;
  signUp(name: string, email: string, password: string): Promise<"signed-in" | "confirm-email">;
  signOut(): Promise<void>;
  conversations(): Promise<Conversation[]>;
  create(title: string): Promise<string>;
  join(code: string): Promise<string>;
  leave(conversationId: string): Promise<void>;
  members(conversationId: string): Promise<Profile[]>;
  /** The newest messages, in no particular order. */
  messages(conversationId: string, limit?: number): Promise<Message[]>;
  send(message: Message): Promise<void>;
  /** Only shares that are on and unexpired. */
  shares(conversationId: string): Promise<Share[]>;
  /**
   * Passing null turns sharing off and erases the stored coordinates. With `renew`, only
   * updates the share with that expiry, and resolves false if it was stopped or replaced
   * from another tab or device.
   */
  saveShare(
    conversationId: string,
    share: (Position & { expiresAt: string }) | null,
    renew?: boolean,
  ): Promise<boolean>;
  open(conversationId: string, handlers: RoomHandlers): Room;
}
