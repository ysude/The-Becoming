import type { AppState } from "../../types";
import { parseState } from "../../lib/storage";
export const equal = (a: unknown, b: unknown): boolean => {
  if (Object.is(a, b)) return true;
  if (!a || !b || typeof a !== "object" || typeof b !== "object") return false;
  if (Array.isArray(a) || Array.isArray(b))
    return (
      Array.isArray(a) &&
      Array.isArray(b) &&
      a.length === b.length &&
      a.every((v, i) => equal(v, b[i]))
    );
  const x = a as Record<string, unknown>,
    y = b as Record<string, unknown>;
  return (
    Object.keys(x).length === Object.keys(y).length &&
    Object.keys(x).every((k) => Object.hasOwn(y, k) && equal(x[k], y[k]))
  );
};
const collections = new Set(["goals", "habits", "entries", "creator"]);
const object = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === "object" && !Array.isArray(v);
/** Absence relative to the common ancestor is a deletion. */
export function mergeStates(
  base: AppState,
  local: AppState,
  remote: AppState,
  prefer?: "local" | "remote",
) {
  const conflicts: string[] = [];
  function merge(b: unknown, l: unknown, r: unknown, path: string): unknown {
    if (equal(l, r)) return l;
    if (equal(l, b)) return r;
    if (equal(r, b)) return l;
    if (Array.isArray(l) && Array.isArray(r) && collections.has(path)) {
      const map = (v: unknown) =>
        Object.fromEntries((Array.isArray(v) ? v : []).map((i) => [i.id, i]));
      const bm = map(b),
        lm = map(l),
        rm = map(r);
      return [
        ...new Set([
          ...Object.keys(lm),
          ...Object.keys(rm),
          ...Object.keys(bm),
        ]),
      ]
        .map((id) => merge(bm[id], lm[id], rm[id], `${path}/${id}`))
        .filter((v) => v !== undefined);
    }
    if (
      path.endsWith("/checks") &&
      Array.isArray(b) &&
      Array.isArray(l) &&
      Array.isArray(r)
    )
      return [...new Set([...b, ...l, ...r])].filter((v) =>
        merge(b.includes(v), l.includes(v), r.includes(v), `${path}/${v}`),
      );
    if (object(l) && object(r) && (object(b) || b === undefined)) {
      const bm = object(b) ? b : {};
      return Object.fromEntries(
        [...new Set([...Object.keys(bm), ...Object.keys(l), ...Object.keys(r)])]
          .map((k) => [k, merge(bm[k], l[k], r[k], path ? `${path}/${k}` : k)])
          .filter(([, v]) => v !== undefined),
      );
    }
    conflicts.push(path);
    return prefer === "remote" ? r : l;
  }
  const result = merge(base, local, remote, "");
  try {
    return { data: parseState(JSON.stringify(result)), conflicts };
  } catch {
    return {
      data: prefer === "remote" ? remote : local,
      conflicts: [...conflicts, "workspace/validation"],
    };
  }
}
/** Record-level pending edits and explicit deletion paths persisted with the common ancestor. */
export function changes(base: AppState, data: AppState) {
  const pending: string[] = [],
    deleted: string[] = [];
  for (const domain of Object.keys(data) as (keyof AppState)[]) {
    if (domain === "version") continue;
    const toMap = (value: unknown): Record<string, unknown> =>
      Array.isArray(value)
        ? Object.fromEntries(value.map((v) => [v.id, v]))
        : (value as Record<string, unknown>);
    const b = toMap(base[domain]),
      d = toMap(data[domain]);
    for (const id of new Set([...Object.keys(b), ...Object.keys(d)])) {
      if (!equal(b[id], d[id])) pending.push(`${domain}/${id}`);
      if (Object.hasOwn(b, id) && !Object.hasOwn(d, id))
        deleted.push(`${domain}/${id}`);
    }
  }
  return { pending, deleted };
}
