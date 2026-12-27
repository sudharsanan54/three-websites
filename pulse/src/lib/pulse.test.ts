import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LocationSharer } from "./location-sharer";
import { ago, mergeMessages, timeLeft } from "./messages";

const msg = (id: string, createdAt: string) => ({
  id, createdAt, conversationId: "c", senderId: "u", body: id,
});

describe("messages", () => {
  it("dedupes an optimistic message when the server copy arrives", () => {
    const merged = mergeMessages(
      [msg("a", "2026-01-01T00:00:05Z")],
      [msg("a", "2026-01-01T00:00:01Z"), msg("b", "2026-01-01T00:00:00Z")],
    );
    expect(merged.map((m) => m.id)).toEqual(["b", "a"]);
    expect(merged[1].createdAt).toBe("2026-01-01T00:00:01Z");
  });
  it("formats durations", () => {
    const now = Date.parse("2026-01-01T00:00:00Z");
    expect(timeLeft("2026-01-01T01:00:00Z", now)).toBe("1 h left");
    expect(timeLeft("2026-01-01T00:15:08Z", now)).toBe("15 min left");
    expect(timeLeft("2025-12-31T23:59:00Z", now)).toBe("ended");
    expect(ago("2025-12-31T23:57:00Z", now)).toBe("3 min ago");
  });
});

describe("LocationSharer", () => {
  let emit: PositionCallback;
  let fail: PositionErrorCallback;
  const geo = { watchPosition: vi.fn(), clearWatch: vi.fn() };
  const at = (latitude: number) =>
    emit({ coords: { latitude, longitude: 2, accuracy: 5 } } as GeolocationPosition);

  beforeEach(() => {
    vi.useFakeTimers();
    geo.clearWatch.mockReset();
    geo.watchPosition.mockReset().mockImplementation((ok, err) => {
      emit = ok;
      fail = err;
      return 7;
    });
  });
  afterEach(() => vi.useRealTimers());

  it("does not touch geolocation until started", () => {
    new LocationSharer(geo, vi.fn(), vi.fn());
    expect(geo.watchPosition).not.toHaveBeenCalled();
  });

  it("throttles updates and sends the most recent position", async () => {
    const save = vi.fn().mockResolvedValue(true);
    const s = new LocationSharer(geo, save, vi.fn());
    s.start(15);
    at(1);
    await vi.advanceTimersByTimeAsync(0);
    at(2);
    at(3);
    await vi.advanceTimersByTimeAsync(4000);
    expect(save).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1000);
    expect(save).toHaveBeenCalledTimes(2);
    expect(save.mock.lastCall?.[0]).toMatchObject({ lat: 3 });
  });

  it("writes 'off' last even when a position is still in flight", async () => {
    const order: string[] = [];
    const save = vi.fn((share) => new Promise<boolean>((done) =>
      setTimeout(() => { order.push(share ? "on" : "off"); done(true); }, share ? 1000 : 1)));
    const s = new LocationSharer(geo, save, vi.fn());
    s.start(15);
    at(1);
    await vi.advanceTimersByTimeAsync(10);
    const stopped = s.stop();
    at(2); // late reading after stop
    await vi.advanceTimersByTimeAsync(20_000);
    await stopped;
    expect(order).toEqual(["on", "off"]);
    expect(geo.clearWatch).toHaveBeenCalledWith(7);
  });

  it("stops, without writing, when it was stopped from another tab", async () => {
    const save = vi.fn().mockResolvedValueOnce(true).mockResolvedValue(false);
    const change = vi.fn();
    new LocationSharer(geo, save, change).start(15);
    at(1);
    await vi.advanceTimersByTimeAsync(5000);
    at(2);
    await vi.advanceTimersByTimeAsync(20_000);
    expect(save.mock.calls.map(([, renew]) => renew)).toEqual([false, true]);
    expect(geo.clearWatch).toHaveBeenCalledWith(7);
    expect(change.mock.lastCall?.[0]).toBeNull();
  });

  it("stops itself when the time runs out", async () => {
    const save = vi.fn().mockResolvedValue(true);
    const change = vi.fn();
    new LocationSharer(geo, save, change).start(15);
    await vi.advanceTimersByTimeAsync(15 * 60_000);
    expect(save).toHaveBeenLastCalledWith(null, false);
    expect(change.mock.lastCall?.[0]).toBeNull();
  });

  it("stops on refusal but keeps trying when the signal drops", async () => {
    const save = vi.fn().mockResolvedValue(true);
    const change = vi.fn();
    new LocationSharer(geo, save, change).start(15);
    fail({ code: 2 } as GeolocationPositionError);
    expect(geo.clearWatch).not.toHaveBeenCalled();
    fail({ code: 1 } as GeolocationPositionError);
    expect(geo.clearWatch).toHaveBeenCalled();
    expect(change.mock.lastCall?.[1]).toMatch(/refused/);
  });
});
