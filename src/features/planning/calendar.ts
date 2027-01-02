import { addDays, todayLocal } from "../../lib/dates";

export const PLAN_START = "2027-01-04";
export const PLAN_END = "2028-01-02";
export const planDates = Array.from({ length: 364 }, (_, i) =>
  addDays(PLAN_START, i),
);
const phases = [
  "Foundation · Temel",
  "Acquisition · Kazanım",
  "Consolidation · Pekiştirme",
  "Performance · Kalite",
];
export const cycles = phases.map((name, i) => ({
  id: `q${i + 1}`,
  number: i + 1,
  name,
  start: addDays(PLAN_START, i * 91),
  workEnd: addDays(PLAN_START, i * 91 + 83),
  reviewStart: addDays(PLAN_START, i * 91 + 84),
  end: addDays(PLAN_START, i * 91 + 90),
}));
export function planningDay(date: string) {
  const index = planDates.indexOf(date);
  if (index < 0) return null;
  const cycle = cycles[Math.floor(index / 91)];
  const week = Math.floor((index % 91) / 7) + 1;
  const weekday = index % 7;
  const weekStart = addDays(date, -weekday);
  return { cycle, week, weekday, weekStart, review: week === 13 };
}
export const weekDates = (start: string) =>
  Array.from({ length: 7 }, (_, i) => addDays(start, i));
export const initialPlanDate = () =>
  planDates.includes(todayLocal()) ? todayLocal() : PLAN_START;
export const dayNames = [
  "Pazartesi",
  "Salı",
  "Çarşamba",
  "Perşembe",
  "Cuma",
  "Cumartesi",
  "Pazar",
];
export const phaseName = (week: number) =>
  week === 13
    ? "Dinlenme, değerlendirme & planlama"
    : week <= 4
      ? "Teknik & uyum"
      : week <= 8
        ? "Kademeli gelişim"
        : "Pekiştirme & ölçüm";
