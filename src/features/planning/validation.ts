import type { PlanningState } from "./types";
import { cycles, planDates, planningDay } from "./calendar";

const object = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === "object" && !Array.isArray(v);
const texts = (v: Record<string, unknown>, fields: string[]) =>
  fields.every((k) => typeof v[k] === "string");
const areas = [
  "career",
  "bootcamp",
  "space-dwarfs",
  "skating",
  "korean",
  "health",
  "habits",
  "finances",
  "relationships",
  "content",
  "personal",
];
export const validPlanTime = (v: unknown) => {
  if (v === "") return true;
  if (
    typeof v !== "string" ||
    !/^([01]\d|2[0-3]):[0-5]\d([–-]([01]\d|2[0-3]):[0-5]\d)?$/.test(v)
  )
    return false;
  const parts = v.split(/[–-]/);
  return parts.length === 1 || parts[0] < parts[1];
};
const duration = (v: unknown) =>
  typeof v === "number" && Number.isInteger(v) && v >= 1 && v <= 1440;
const safeId = (v: string) =>
  /^[a-zA-Z0-9:_-]{1,160}$/.test(v) &&
  !["__proto__", "constructor", "prototype"].includes(v);
const fail = () => {
  throw new Error("Geçersiz döngü veya günlük plan kaydı.");
};
export function validatePlanning(s: PlanningState) {
  for (const field of [
    "cyclePlans",
    "weekPlans",
    "routines",
    "planActions",
    "actionLogs",
  ] as const) {
    if (!object(s[field])) fail();
    for (const [id, value] of Object.entries(s[field]))
      if (!safeId(id) || !object(value)) fail();
  }
  for (const [id, value] of Object.entries(s.cyclePlans))
    if (
      !cycles.some((c) => c.id === id) ||
      !texts(value as unknown as Record<string, unknown>, [
        "outcomes",
        "evidence",
        "review",
        "nextPriorities",
      ])
    )
      fail();
  for (const [id, value] of Object.entries(s.weekPlans))
    if (
      planningDay(id)?.weekday !== 0 ||
      !texts(value as unknown as Record<string, unknown>, [
        "focus",
        "outcomes",
        "review",
      ])
    )
      fail();
  for (const [id, r] of Object.entries(s.routines)) {
    if (
      r.id !== id ||
      !texts(r as unknown as Record<string, unknown>, [
        "id",
        "title",
        "instruction",
        "area",
        "time",
        "until",
      ]) ||
      !areas.includes(r.area) ||
      !validPlanTime(r.time) ||
      !duration(r.minutes) ||
      !planDates.includes(r.until) ||
      !["training", "teaching", "life"].includes(r.category) ||
      typeof r.enabled !== "boolean" ||
      typeof r.reviewWeek !== "boolean" ||
      !Array.isArray(r.weekdays) ||
      r.weekdays.length === 0 ||
      new Set(r.weekdays).size !== r.weekdays.length ||
      r.weekdays.some((n) => !Number.isInteger(n) || n < 0 || n > 6)
    )
      fail();
  }
  for (const [id, a] of Object.entries(s.planActions)) {
    const validSource =
      a.source === "custom"
        ? id.startsWith("custom:")
        : a.source === "daily"
          ? id === `daily:${a.date}`
          : a.source === "bootcamp"
            ? id === `bootcamp:${a.date}`
            : a.source === "routine" &&
              /^routine:[a-zA-Z0-9_-]+:\d{4}-\d{2}-\d{2}$/.test(id) &&
              id.endsWith(a.date);
    if (
      id !== a.id ||
      !texts(a as unknown as Record<string, unknown>, [
        "id",
        "date",
        "title",
        "instruction",
        "minimum",
        "area",
        "time",
      ]) ||
      !planDates.includes(a.date) ||
      !areas.includes(a.area) ||
      !duration(a.minutes) ||
      typeof a.hidden !== "boolean" ||
      !validPlanTime(a.time) ||
      !validSource
    )
      fail();
  }
  for (const [id, log] of Object.entries(s.actionLogs)) {
    const date = id.slice(-10);
    if (
      !["daily:", "routine:", "bootcamp:", "custom:"].some((prefix) =>
        id.startsWith(prefix),
      ) ||
      (!id.startsWith("custom:") && !planDates.includes(date)) ||
      !["open", "done", "skipped"].includes(log.status) ||
      typeof log.notes !== "string"
    )
      fail();
  }
}
