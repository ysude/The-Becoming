import type { AppState, DayState, Session } from "../types";
import { cycleDates } from "./dates";
import { freshPlanning } from "../features/planning/model";
import { validatePlanning } from "../features/planning/validation";
import { planDates } from "../features/planning/calendar";
export const KEY = "becoming.v1";
export const emptyDay = (): DayState => ({
  status: "open",
  mode: "standard",
  notes: "",
  answers: [],
});
export const emptySession = (): Session => ({
  cancelled: false,
  extra: false,
  attended: false,
  time: "18:00–21:00",
  topic: "",
  assignment: "",
  notes: "",
  practice: "",
  link: "",
  question: "",
});
export const freshState = (): AppState => ({
  ...freshPlanning(),
  version: 1,
  days: {},
  goals: [],
  habits: [
    { id: "korean", title: "14:00 · Korece dersim", checks: [] },
    { id: "pause", title: "Kısa bir dinlenme molası", checks: [] },
  ],
  sessions: {},
  entries: [],
  creator: [],
  reviews: {},
  journal: {},
});
export function parseState(raw: string): AppState {
  const s = JSON.parse(raw);
  if (
    !s ||
    s.version !== 1 ||
    !s.days ||
    !s.sessions ||
    !s.reviews ||
    !s.journal ||
    !["goals", "habits", "entries", "creator"].every((k) => Array.isArray(s[k]))
  )
    throw new Error("Geçersiz yedek dosyası.");
  const record = (v: unknown) =>
    v !== null && typeof v === "object" && !Array.isArray(v);
  const strings = (v: unknown) =>
    record(v) && Object.values(v as object).every((x) => typeof x === "string");
  if (
    !record(s.days) ||
    !record(s.sessions) ||
    !strings(s.reviews) ||
    !strings(s.journal)
  )
    throw new Error("Geçersiz kayıtlar.");
  for (const [date, d] of Object.entries(s.days) as [string, DayState][]) {
    if (
      !/^2027-\d{2}-\d{2}$/.test(date) ||
      !d ||
      !["open", "done", "skipped"].includes(d.status) ||
      !["minimum", "standard", "deep"].includes(d.mode) ||
      typeof d.notes !== "string" ||
      !Array.isArray(d.answers) ||
      !d.answers.every((a) => typeof a === "string")
    )
      throw new Error("Geçersiz günlük kaydı.");
  }
  const fields: Record<string, string[]> = {
    goals: ["id", "title", "why", "baseline", "target", "area"],
    habits: ["id", "title"],
    entries: [
      "id",
      "area",
      "date",
      "title",
      "notes",
      "next",
      "link",
      "status",
      "milestone",
      "priority",
      "blocker",
      "effort",
    ],
    creator: [
      "id",
      "title",
      "pillar",
      "hook",
      "story",
      "shots",
      "cta",
      "caption",
      "date",
      "status",
      "clip",
    ],
  };
  for (const [key, keys] of Object.entries(fields))
    for (const item of s[key])
      if (!record(item) || !keys.every((k) => typeof item[k] === "string"))
        throw new Error("Eksik alanlar içeren yedek.");
  if (
    s.goals.length > 3 ||
    s.goals.some(
      (g: { progress: number }) =>
        !Number.isFinite(g.progress) || g.progress < 0 || g.progress > 100,
    ) ||
    s.habits.some(
      (h: { checks: unknown }) =>
        !Array.isArray(h.checks) ||
        !h.checks.every((v: unknown) => typeof v === "string"),
    )
  )
    throw new Error("Geçersiz hedef veya alışkanlık.");
  for (const v of Object.values(s.sessions) as Session[])
    if (
      !v ||
      !["cancelled", "extra", "attended"].every(
        (k) => typeof v[k as keyof Session] === "boolean",
      ) ||
      ![
        "time",
        "topic",
        "assignment",
        "notes",
        "practice",
        "link",
        "question",
      ].every((k) => typeof v[k as keyof Session] === "string")
    )
      throw new Error("Geçersiz oturum.");
  const validDate = (d: string) =>
    /^\d{4}-\d{2}-\d{2}$/.test(d) &&
    !Number.isNaN(Date.parse(d + "T12:00:00Z")) &&
    new Date(d + "T12:00:00Z").toISOString().slice(0, 10) === d;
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
  if (
    Object.keys(s.days).some((d) => !cycleDates.includes(d)) ||
    Object.keys(s.journal).some(
      (d) => !cycleDates.includes(d) && !planDates.includes(d),
    ) ||
    Object.keys(s.sessions).some((d) => !validDate(d)) ||
    Object.keys(s.reviews).some(
      (w) => !Array.from({ length: 13 }, (_, i) => String(i + 1)).includes(w),
    )
  )
    throw new Error("Yedekte geçersiz tarih veya hafta var.");
  if (
    s.entries.some(
      (e: { area: string; date: string; status: string }) =>
        !areas.includes(e.area) ||
        !validDate(e.date) ||
        !["Planlandı", "Devam ediyor", "Bloke", "Tamamlandı"].includes(
          e.status,
        ),
    ) ||
    s.goals.some((g: { area: string }) => !areas.includes(g.area)) ||
    s.creator.some(
      (c: { date: string; status: string; pillar: string }) =>
        (c.date && !validDate(c.date)) ||
        !["Fikir", "Hazırlanıyor", "Planlandı", "Yayınlandı"].includes(
          c.status,
        ) ||
        !["Oyun geliştirme", "Paten", "Üniversite", "Kişisel gelişim"].includes(
          c.pillar,
        ),
    )
  )
    throw new Error("Geçersiz alan veya durum.");
  for (const key of ["goals", "habits", "entries", "creator"])
    if (new Set(s[key].map((v: { id: string }) => v.id)).size !== s[key].length)
      throw new Error("Yinelenen kayıt kimliği.");
  // Missing fields identify a legacy backup. Explicit malformed fields still fail.
  const defaults = freshPlanning();
  for (const key of Object.keys(defaults) as (keyof typeof defaults)[])
    if (!Object.hasOwn(s, key)) s[key] = defaults[key];
  validatePlanning(s);
  return s as AppState;
}
export function loadState(): AppState {
  const raw = localStorage.getItem(KEY);
  return raw ? parseState(raw) : freshState();
}
export function progress(days: AppState["days"]) {
  return Math.round(
    (Object.values(days).filter((d) => d.status === "done").length / 90) * 100,
  );
}
