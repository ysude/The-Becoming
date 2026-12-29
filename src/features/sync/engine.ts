import type { AppState } from "../../types";
import { freshState, parseState } from "../../lib/storage";
import { changes, equal, mergeStates } from "./merge";
export interface Snapshot {
  data: AppState;
  revision: number;
}
export interface Cache extends Snapshot {
  dirty: boolean;
  base?: AppState;
  lastSync?: string;
  deleted?: string[];
  mergeConflict?: { remote: Snapshot | null; paths: string[] };
  // Persist before sending; an uncertain response is retried with this same ID.
  write?: { id: string; data: AppState; revision: number };
}
export interface RemoteStore {
  read(): Promise<Snapshot | null>;
  write(
    data: AppState,
    revision: number,
    mutationId?: string,
  ): Promise<Snapshot>;
}
export class ConflictError extends Error {
  constructor() {
    super("Başka bir cihaz aynı kaydı değiştirdi.");
  }
}
export function parseCache(raw: string): Cache {
  const c = JSON.parse(raw);
  if (
    !Number.isSafeInteger(c.revision) ||
    c.revision < 0 ||
    typeof c.dirty !== "boolean"
  )
    throw new Error("Geçersiz cihaz önbelleği");
  const data = parseState(JSON.stringify(c.data));
  const base = c.base
    ? parseState(JSON.stringify(c.base))
    : c.dirty
      ? undefined
      : data;
  if (c.mergeConflict?.remote)
    c.mergeConflict.remote.data = parseState(
      JSON.stringify(c.mergeConflict.remote.data),
    );
  if (
    c.write &&
    (typeof c.write.id !== "string" ||
      !Number.isSafeInteger(c.write.revision) ||
      c.write.revision < 0)
  )
    throw new Error("Geçersiz bekleyen kayıt");
  return {
    ...c,
    data,
    base,
    write: c.write
      ? { ...c.write, data: parseState(JSON.stringify(c.write.data)) }
      : undefined,
  };
}
export class SyncEngine {
  cache: Cache;
  conflict: Snapshot | null = null;
  conflicts: string[] = [];
  blocked = false;
  private saving = false;
  private refreshing = false;
  private persistenceFailed = false;
  constructor(
    cache: Cache | null,
    private remote: RemoteStore,
    private emit: (cache: Cache) => void,
  ) {
    this.cache = cache || {
      data: freshState(),
      base: freshState(),
      revision: 0,
      dirty: false,
    };
    if (cache?.mergeConflict) {
      this.blocked = true;
      this.conflict = cache.mergeConflict.remote;
      this.conflicts = cache.mergeConflict.paths;
    }
  }
  private publish() {
    this.cache = {
      ...this.cache,
      deleted: this.cache.base
        ? changes(this.cache.base, this.cache.data).deleted
        : [],
    };
    this.persistenceFailed = true;
    this.emit(this.cache);
    this.persistenceFailed = false;
  }
  edit(fn: (data: AppState) => AppState) {
    const data = parseState(JSON.stringify(fn(this.cache.data)));
    this.cache = { ...this.cache, data, dirty: true };
    this.publish();
  }
  private accept(remote: Snapshot | null) {
    const rev = remote?.revision || 0,
      data = remote?.data || freshState();
    // A deleted/restored server workspace must never erase this device's last good copy.
    if (rev < this.cache.revision) {
      this.conflict = remote;
      this.blocked = true;
      this.conflicts = ["workspace/remote-history"];
      this.cache = {
        ...this.cache,
        dirty: true,
        mergeConflict: { remote, paths: this.conflicts },
      };
      this.publish();
      return "conflict" as const;
    }
    if (this.cache.dirty && rev !== this.cache.revision) {
      const merged = this.cache.base
        ? mergeStates(this.cache.base, this.cache.data, data)
        : null;
      if (!merged || merged.conflicts.length) {
        this.conflict = remote;
        this.blocked = true;
        this.conflicts = merged?.conflicts || ["workspace/legacy-cache"];
        this.cache = {
          ...this.cache,
          mergeConflict: { remote, paths: this.conflicts },
        };
        this.publish();
        return "conflict" as const;
      }
      this.cache = {
        ...this.cache,
        data: merged.data,
        base: data,
        revision: rev,
        dirty: !equal(merged.data, data),
        write: undefined,
      };
    } else if (!this.cache.dirty) {
      this.cache = {
        ...this.cache,
        data,
        base: data,
        revision: rev,
        dirty: !remote,
        write: undefined,
      };
    }
    this.cache = {
      ...this.cache,
      lastSync: this.cache.dirty
        ? this.cache.lastSync
        : new Date().toISOString(),
    };
    this.blocked = false;
    this.conflict = null;
    this.conflicts = [];
    this.publish();
    return "ready" as const;
  }
  async refresh() {
    if (this.saving || this.refreshing)
      return this.blocked ? ("conflict" as const) : ("ready" as const);
    if (this.cache.write) await this.save();
    if (this.blocked) return "conflict" as const;
    this.refreshing = true;
    try {
      return this.accept(await this.remote.read());
    } finally {
      this.refreshing = false;
    }
  }
  async save() {
    if (this.saving || this.refreshing || this.blocked || !this.cache.dirty)
      return;
    if (this.persistenceFailed) this.publish();
    this.saving = true;
    try {
      while (this.cache.dirty && !this.blocked) {
        if (!this.cache.write) {
          this.cache = {
            ...this.cache,
            write: {
              id: crypto.randomUUID(),
              data: this.cache.data,
              revision: this.cache.revision,
            },
          };
          this.publish();
        }
        const sent = this.cache.write!;
        let saved: Snapshot;
        try {
          saved = await this.remote.write(sent.data, sent.revision, sent.id);
        } catch (e) {
          if (e instanceof ConflictError) {
            this.cache = { ...this.cache, write: undefined };
            this.publish();
            this.accept(await this.remote.read());
          }
          throw e;
        }
        this.cache = {
          ...this.cache,
          base: saved.data,
          revision: saved.revision,
          dirty: !equal(this.cache.data, sent.data),
          write: undefined,
          lastSync: new Date().toISOString(),
        };
        this.publish();
      }
    } finally {
      this.saving = false;
    }
  }
  resolve(prefer: "local" | "remote") {
    if (!this.blocked) return;
    const remote = this.conflict?.data || freshState();
    const data = this.conflicts.includes("workspace/remote-history")
      ? prefer === "remote"
        ? remote
        : this.cache.data
      : this.cache.base
        ? mergeStates(this.cache.base, this.cache.data, remote, prefer).data
        : prefer === "remote"
          ? remote
          : this.cache.data;
    this.cache = {
      ...this.cache,
      data,
      base: remote,
      revision: this.conflict?.revision || 0,
      dirty: !equal(data, remote),
      write: undefined,
      mergeConflict: undefined,
    };
    this.blocked = false;
    this.conflict = null;
    this.conflicts = [];
    this.publish();
  }
  useRemote() {
    this.resolve("remote");
  }
  keepLocal() {
    this.resolve("local");
  }
  importLocal(data: AppState) {
    const remote = { data: this.cache.data, revision: this.cache.revision };
    const result = mergeStates(freshState(), data, remote.data);
    this.cache = {
      ...this.cache,
      data: result.conflicts.length ? data : result.data,
      base: result.conflicts.length ? freshState() : remote.data,
      dirty: true,
      write: undefined,
    };
    if (result.conflicts.length) {
      this.blocked = true;
      this.conflict = remote;
      this.conflicts = result.conflicts;
      this.cache.mergeConflict = { remote, paths: result.conflicts };
    }
    this.publish();
  }
}
