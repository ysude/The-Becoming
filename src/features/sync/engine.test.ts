import { describe, it, expect } from "vitest";
import { freshState } from "../../lib/storage";
import { ConflictError, parseCache, SyncEngine } from "./engine";
import type { Snapshot, RemoteStore, Cache } from "./engine";
function server() {
  let state: Snapshot | null = null;
  return {
    read: async () => state,
    write: async (data, revision) => {
      if ((state?.revision || 0) !== revision) throw new ConflictError();
      state = { data, revision: revision + 1 };
      return state;
    },
  } satisfies RemoteStore;
}
describe("cloud synchronization", () => {
  it("moves edits to another device and preserves all journal data", async () => {
    const remote = server();
    const first = new SyncEngine(null, remote, () => {});
    await first.refresh();
    first.edit((s) => ({ ...s, journal: { "2027-01-01": "Test notu" } }));
    await first.save();
    const second = new SyncEngine(null, remote, () => {});
    await second.refresh();
    expect(second.cache.data.journal["2027-01-01"]).toBe("Test notu");
    expect(second.cache.dirty).toBe(false);
  });
  it("preserves offline edits and detects conflicts on reconnect", async () => {
    const remote = server();
    const first = new SyncEngine(null, remote, () => {});
    await first.refresh();
    await first.save();
    const cache = structuredClone(first.cache);
    first.edit((s) => ({ ...s, reviews: { "1": "Cihaz A" } }));
    await first.save();
    const second = new SyncEngine(cache, remote, () => {});
    second.edit((s) => ({ ...s, reviews: { "1": "Cihaz B" } }));
    expect(await second.refresh()).toBe("conflict");
    expect(second.cache.data.reviews["1"]).toBe("Cihaz B");
    await second.save();
    expect((await remote.read())?.data.reviews["1"]).toBe("Cihaz A");
    second.keepLocal();
    await second.save();
    expect((await remote.read())?.data.reviews["1"]).toBe("Cihaz B");
  });
  it("allows choosing the remote version without overwriting it", async () => {
    const remote = server();
    const first = new SyncEngine(null, remote, () => {});
    await first.refresh();
    await first.save();
    const other = new SyncEngine(
      { ...first.cache, dirty: true },
      remote,
      () => {},
    );
    first.edit((s) => ({ ...s, reviews: { "1": "Sunucu" } }));
    await first.save();
    await other.refresh();
    other.useRemote();
    expect(other.cache.data.reviews["1"]).toBe("Sunucu");
    expect(other.cache.dirty).toBe(false);
  });
  it("queues edits made while an earlier save is in flight", async () => {
    let release: () => void = () => {};
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    const remote = server();
    let first = true;
    const slow: RemoteStore = {
      read: remote.read,
      write: async (d, r) => {
        if (first) {
          first = false;
          await gate;
        }
        return remote.write(d, r);
      },
    };
    const engine = new SyncEngine(null, slow, () => {});
    await engine.refresh();
    engine.edit((s) => ({ ...s, reviews: { "1": "İlk" } }));
    const saving = engine.save();
    engine.edit((s) => ({ ...s, reviews: { "1": "Son" } }));
    release();
    await saving;
    expect((await remote.read())?.data.reviews["1"]).toBe("Son");
    expect(engine.cache.dirty).toBe(false);
  });
  it("does not lose pending state when network fails", async () => {
    const offline: RemoteStore = {
      read: async () => {
        throw new Error("offline");
      },
      write: async () => {
        throw new Error("offline");
      },
    };
    const cache: Cache = { data: freshState(), revision: 2, dirty: false };
    const engine = new SyncEngine(cache, offline, () => {});
    engine.edit((s) => ({ ...s, reviews: { "1": "Bekliyor" } }));
    await expect(engine.save()).rejects.toThrow("offline");
    expect(engine.cache.dirty).toBe(true);
    expect(parseCache(JSON.stringify(engine.cache))).toEqual(engine.cache);
  });
  it("rejects invalid caches", () => {
    expect(() => parseCache("{}")).toThrow();
    expect(() =>
      parseCache(
        JSON.stringify({ data: freshState(), revision: -1, dirty: true }),
      ),
    ).toThrow();
  });
});
