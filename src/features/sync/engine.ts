import type { AppState } from "../../types";
import { freshState, parseState } from "../../lib/storage";
export interface Snapshot {
  data: AppState;
  revision: number;
}
export interface Cache extends Snapshot {
  dirty: boolean;
}
export interface RemoteStore {
  read(): Promise<Snapshot | null>;
  write(data: AppState, revision: number): Promise<Snapshot>;
}
export class ConflictError extends Error {
  constructor() {
    super("Başka bir cihaz daha yeni bir sürüm kaydetti.");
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
  return { ...c, data: parseState(JSON.stringify(c.data)) };
}
/** Serial saves with optimistic concurrency; never silently overwrites another device. */
export class SyncEngine {
  cache: Cache;
  conflict: Snapshot | null = null;
  blocked = false;
  private sequence = 0;
  private saving = false;
  private refreshing = false;
  constructor(
    cache: Cache | null,
    private remote: RemoteStore,
    private emit: (cache: Cache) => void,
  ) {
    this.cache = cache || { data: freshState(), revision: 0, dirty: false };
  }
  edit(fn: (data: AppState) => AppState) {
    this.cache = { ...this.cache, data: fn(this.cache.data), dirty: true };
    this.sequence++;
    this.emit(this.cache);
  }
  async refresh() {
    if (this.saving || this.refreshing)
      return this.blocked ? ("conflict" as const) : ("ready" as const);
    this.refreshing = true;
    try {
      const remote = await this.remote.read();
      const rev = remote?.revision || 0;
      if (this.cache.dirty && rev !== this.cache.revision) {
        this.conflict = remote;
        this.blocked = true;
        return "conflict" as const;
      }
      if (!this.cache.dirty) {
        this.cache = {
          data: remote?.data || freshState(),
          revision: rev,
          dirty: !remote,
        };
        this.emit(this.cache);
      }
      this.blocked = false;
      this.conflict = null;
      return "ready" as const;
    } finally {
      this.refreshing = false;
    }
  }
  async save() {
    if (this.saving || this.refreshing || this.blocked || !this.cache.dirty)
      return;
    this.saving = true;
    try {
      while (this.cache.dirty && !this.blocked) {
        const seq = this.sequence;
        const sent = this.cache;
        let saved: Snapshot;
        try {
          saved = await this.remote.write(sent.data, sent.revision);
        } catch (e) {
          if (e instanceof ConflictError) {
            this.blocked = true;
            this.conflict = await this.remote.read();
          }
          throw e;
        }
        this.cache = {
          data: this.sequence === seq ? saved.data : this.cache.data,
          revision: saved.revision,
          dirty: this.sequence !== seq,
        };
        this.emit(this.cache);
      }
    } finally {
      this.saving = false;
    }
  }
  useRemote() {
    if (!this.blocked) return;
    this.cache = {
      data: this.conflict?.data || freshState(),
      revision: this.conflict?.revision || 0,
      dirty: false,
    };
    this.conflict = null;
    this.blocked = false;
    this.sequence++;
    this.emit(this.cache);
  }
  keepLocal() {
    if (!this.blocked) return;
    this.cache = {
      ...this.cache,
      revision: this.conflict?.revision || 0,
      dirty: true,
    };
    this.conflict = null;
    this.blocked = false;
    this.sequence++;
    this.emit(this.cache);
  }
}
