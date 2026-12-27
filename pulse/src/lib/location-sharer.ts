import type { Position } from "./types";

/** With `renew`, resolves false if the share was stopped from another tab or device. */
type Save = (share: (Position & { expiresAt: string }) | null, renew: boolean) => Promise<boolean>;
type Geo = Pick<Geolocation, "watchPosition" | "clearWatch">;

export type SharerState = { expiresAt: string; confirmed: boolean } | null;

const MIN_INTERVAL_MS = 5_000;

/**
 * Owns the one geolocation watch. Nothing touches the location API until start() is
 * called from a click. Writes are queued so a position still in flight can never land
 * after the "off" write and silently turn sharing back on.
 */
export class LocationSharer {
  private watchId: number | null = null;
  private expiryTimer: ReturnType<typeof setTimeout> | undefined;
  private trailingTimer: ReturnType<typeof setTimeout> | undefined;
  private queue: Promise<void> = Promise.resolve();
  private lastSent = -Infinity;
  private latest: Position | null = null;
  private state: SharerState = null;

  constructor(
    private geo: Geo,
    private save: Save,
    private onChange: (state: SharerState, error?: string) => void,
  ) {}

  start(minutes: number) {
    if (this.state) return;
    const expiresAt = new Date(Date.now() + minutes * 60_000).toISOString();
    this.state = { expiresAt, confirmed: false };
    this.onChange(this.state);
    this.expiryTimer = setTimeout(() => void this.stop(), minutes * 60_000);
    this.watchId = this.geo.watchPosition(
      ({ coords }) => {
        this.latest = { lat: coords.latitude, lng: coords.longitude, accuracy: coords.accuracy };
        this.schedule();
      },
      (err) => {
        // A lost signal is temporary, so keep watching. A refusal is final.
        if (err.code === 1) {
          void this.stop("Location permission was refused, so nothing is being shared.");
        } else {
          this.onChange(this.state, "Can't get your position right now. Still trying.");
        }
      },
      { enableHighAccuracy: true, maximumAge: 5_000, timeout: 20_000 },
    );
  }

  private schedule() {
    if (!this.state || this.trailingTimer) return;
    const wait = Math.max(0, this.lastSent + MIN_INTERVAL_MS - Date.now());
    this.trailingTimer = setTimeout(() => {
      this.trailingTimer = undefined;
      this.push();
    }, wait);
  }

  private push() {
    const session = this.state;
    const position = this.latest;
    if (!session || !position) return;
    this.lastSent = Date.now();
    this.queue = this.queue.then(async () => {
      if (this.state?.expiresAt !== session.expiresAt) return; // stopped while queued
      try {
        const saved = await this.save({ ...position, expiresAt: session.expiresAt }, this.state.confirmed);
        if (this.state?.expiresAt === session.expiresAt) {
          // Already erased, and another tab may have started a new share, so don't write.
          if (!saved) return this.halt("Sharing was stopped from another tab or device.");
          this.state = { ...session, confirmed: true };
          this.onChange(this.state);
        }
      } catch {
        if (this.state) this.onChange(this.state, "Couldn't send your position. Retrying.");
      }
    });
  }

  private halt(reason?: string) {
    this.state = null;
    this.latest = null;
    this.lastSent = -Infinity;
    clearTimeout(this.expiryTimer);
    clearTimeout(this.trailingTimer);
    this.trailingTimer = undefined;
    if (this.watchId !== null) this.geo.clearWatch(this.watchId);
    this.watchId = null;
    this.onChange(null, reason);
  }

  /** Stops the watch at once, then erases the stored position. */
  async stop(reason?: string): Promise<void> {
    if (!this.state) return;
    this.halt(reason);
    const erase = this.queue.then(() => this.save(null, false));
    this.queue = erase.then(() => {}, () => {});
    try {
      await erase;
    } catch {
      this.onChange(
        null,
        "This device stopped sending, but your last position couldn't be erased. It will disappear when the time runs out.",
      );
    }
  }
}
