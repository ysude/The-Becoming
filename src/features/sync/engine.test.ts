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
  it("replays a persisted operation after a response is lost, without duplicate revisions", async () => {
    const store = server();
    const receipts = new Map<string, Snapshot>();
    let loseResponse = true;
    const remote: RemoteStore = {
      read: store.read,
      write: async (data, revision, id) => {
        if (receipts.has(id!)) return receipts.get(id!)!;
        const saved = await store.write(data, revision);
        receipts.set(id!, saved);
        if (loseResponse) {
          loseResponse = false;
          throw new Error("response lost");
        }
        return saved;
      },
    };
    const first = new SyncEngine(null, remote, () => {});
    first.edit((s) => ({ ...s, journal: { "2027-01-01": "durable" } }));
    await expect(first.save()).rejects.toThrow("response lost");
    const reloaded = new SyncEngine(
      parseCache(JSON.stringify(first.cache)),
      remote,
      () => {},
    );
    await reloaded.refresh();
    expect(reloaded.cache.dirty).toBe(false);
    expect((await store.read())?.revision).toBe(1);
    expect(receipts.size).toBe(1);
  });
  it("merges independent offline deletions and additions after reload", async () => {
    const remote = server(),
      a = new SyncEngine(null, remote, () => {});
    await a.refresh();
    await a.save();
    const b = new SyncEngine(
      parseCache(JSON.stringify(a.cache)),
      remote,
      () => {},
    );
    b.edit((s) => ({
      ...s,
      habits: s.habits.filter((h) => h.id !== "korean"),
    }));
    a.edit((s) => ({ ...s, journal: { "2027-01-02": "remote note" } }));
    await a.save();
    expect(await b.refresh()).toBe("ready");
    await b.save();
    expect((await remote.read())?.data.habits.map((h) => h.id)).toEqual([
      "pause",
    ]);
    expect((await remote.read())?.data.journal["2027-01-02"]).toBe(
      "remote note",
    );
  });
  it("does not send edits when durable local persistence fails", async () => {
    const remote = server();
    const engine = new SyncEngine(null, remote, () => {
      throw new Error("quota");
    });
    expect(() =>
      engine.edit((s) => ({ ...s, journal: { "2027-01-01": "pending" } })),
    ).toThrow("quota");
    await expect(engine.save()).rejects.toThrow("quota");
    expect(await remote.read()).toBeNull();
    expect(engine.cache.data.journal["2027-01-01"]).toBe("pending");
  });
  it("persists first-login migration conflicts across reloads", async () => {
    const remote = server(),
      a = new SyncEngine(null, remote, () => {});
    await a.refresh();
    a.edit((s) => ({ ...s, journal: { "2027-01-01": "cloud" } }));
    await a.save();
    const legacy = { ...freshState(), journal: { "2027-01-01": "local" } };
    a.importLocal(legacy);
    const reload = new SyncEngine(
      parseCache(JSON.stringify(a.cache)),
      remote,
      () => {},
    );
    expect(reload.blocked).toBe(true);
    await reload.save();
    expect((await remote.read())?.data.journal["2027-01-01"]).toBe("cloud");
    reload.keepLocal();
    await reload.save();
    expect((await remote.read())?.data.journal["2027-01-01"]).toBe("local");
  });
  it("preserves a clean local copy when the server workspace disappears", async () => {
    const data = {
      ...freshState(),
      journal: { "2027-01-01": "last good copy" },
    };
    const missing: RemoteStore = {
      read: async () => null,
      write: async () => {
        throw new Error("unexpected write");
      },
    };
    const engine = new SyncEngine(
      { data, base: data, revision: 8, dirty: false },
      missing,
      () => {},
    );
    expect(await engine.refresh()).toBe("conflict");
    expect(engine.cache.data.journal["2027-01-01"]).toBe("last good copy");
    const reload = new SyncEngine(
      parseCache(JSON.stringify(engine.cache)),
      missing,
      () => {},
    );
    expect(reload.blocked).toBe(true);
    reload.keepLocal();
    expect(reload.cache.revision).toBe(0);
    expect(reload.cache.dirty).toBe(true);
    expect(reload.cache.data.journal["2027-01-01"]).toBe("last good copy");
  });
});
