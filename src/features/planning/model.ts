import type { AppState, Area } from "../../types";
import { scheduled } from "../../lib/dates";
import { dailyTasks } from "../../content/dailyTasks";
import { planningDay, weekDates } from "./calendar";
import {
  dailyPractice,
  defaultRoutines,
  reviewPractice,
  skatingTargets,
} from "./content";
import type { PlanAction, PlanningState } from "./types";

export const areaLabels: Record<Area, string> = {
  career: "Okul & kariyer",
  bootcamp: "Bootcamp",
  "space-dwarfs": "Space Dwarfs",
  skating: "Artistik paten",
  korean: "Korece",
  health: "İyi oluş",
  habits: "Alışkanlıklar",
  finances: "Finans",
  relationships: "İlişkiler",
  content: "İçerik",
  personal: "Kişisel gelişim",
};
export function freshPlanning(): PlanningState {
  return {
    cyclePlans: {},
    weekPlans: {},
    routines: defaultRoutines(),
    planActions: {},
    actionLogs: {},
  };
}
export function linkedDailyTask(date: string) {
  return planningDay(date)?.review
    ? undefined
    : dailyTasks.find((t) => t.date === date);
}
export function actionNotes(state: AppState, action: PlanAction) {
  return action.source === "daily" && linkedDailyTask(action.date)
    ? state.days[action.date]?.notes || ""
    : state.actionLogs[action.id]?.notes || "";
}
/** Canonical dated action dataset shared by daily/weekly UI and printable cards/workbook. */
export function actionsForDate(state: AppState, date: string): PlanAction[] {
  const context = planningDay(date);
  if (!context) return [];
  const { weekday, review } = context;
  const linked = linkedDailyTask(date);
  const [title, instruction, minimum] = (
    review ? reviewPractice : dailyPractice
  )[weekday];
  const generated: PlanAction[] = [
    {
      id: `daily:${date}`,
      date,
      title: linked?.title || title,
      instruction: linked?.instruction || instruction,
      minimum: linked?.minimumVersion || minimum,
      area: "personal",
      time: "",
      minutes: linked?.estimatedMinutes || 5,
      source: "daily",
      hidden: false,
    },
  ];
  Object.values(state.routines)
    .filter(
      (r) =>
        r.enabled &&
        r.weekdays.includes(weekday) &&
        date <= r.until &&
        (!review || r.reviewWeek),
    )
    .forEach((r) => {
      // The legacy habit tracker remains the source for the Korean checkbox.
      // Habit completion is reflected by actionStatus, so neither screen drifts.
      generated.push({
        id: `routine:${r.id}:${date}`,
        date,
        title: r.title,
        instruction:
          r.instruction +
          (r.id.startsWith("ice-")
            ? ` Dönem referansı (antrenörle seç): ${r.id === "ice-tue" ? skatingTargets[context.cycle.number - 1].spins + " " + skatingTargets[context.cycle.number - 1].skills : skatingTargets[context.cycle.number - 1].jumps}`
            : ""),
        minimum: "Bugün yalnızca bir küçük gözlem veya sonraki adım kaydet.",
        area: r.area,
        time: r.time,
        minutes: r.minutes,
        source: "routine",
        hidden: false,
      });
    });
  const session = state.sessions[date];
  if ((scheduled(date) || session?.extra) && !session?.cancelled) {
    generated.push({
      id: `bootcamp:${date}`,
      date,
      title: session?.topic
        ? `Bootcamp · ${session.topic}`
        : "Bootcamp · planlanan oturum",
      instruction:
        "Oturumu takviminden doğrula. Gerçek konuyu, verilen ödevi ve bir soruyu Bootcamp alanına kaydet. Ders konusu önceden varsayılmaz.",
      minimum: "Oturum durumunu ve tek bir soruyu kaydet.",
      area: "bootcamp",
      time: session?.time || "18:00–21:00",
      minutes: sessionMinutes(session?.time),
      source: "bootcamp",
      hidden: false,
    });
  }
  const result = new Map(generated.map((a) => [a.id, a]));
  Object.values(state.planActions)
    .filter((a) => a.date === date)
    .forEach((a) => {
      // Cancelled class overrides must not resurrect a cancelled session.
      if (
        a.source !== "bootcamp" ||
        ((scheduled(date) || session?.extra) && !session?.cancelled)
      )
        result.set(a.id, a);
    });
  return [...result.values()]
    .filter((a) => !a.hidden)
    .sort((a, b) => {
      const start = (x: PlanAction) => (x.time ? x.time.slice(0, 5) : "99:99");
      return start(a).localeCompare(start(b)) || a.id.localeCompare(b.id);
    });
}
export function actionStatus(state: AppState, action: PlanAction) {
  if (action.source === "daily" && linkedDailyTask(action.date))
    return state.days[action.date]?.status || "open";
  if (action.source === "bootcamp")
    return state.sessions[action.date]?.attended
      ? "done"
      : state.actionLogs[action.id]?.status === "skipped"
        ? "skipped"
        : "open";
  if (action.id === `routine:korean:${action.date}`) {
    const habit = state.habits.find((h) => h.id === "korean");
    if (habit)
      return habit.checks.includes(action.date)
        ? "done"
        : state.actionLogs[action.id]?.status === "skipped"
          ? "skipped"
          : "open";
  }
  return state.actionLogs[action.id]?.status || "open";
}
export function weekSummary(state: AppState, start: string) {
  const actions = weekDates(start).flatMap((date) =>
    actionsForDate(state, date),
  );
  return {
    total: actions.length,
    done: actions.filter((a) => actionStatus(state, a) === "done").length,
    skipped: actions.filter((a) => actionStatus(state, a) === "skipped").length,
    minutes: actions.reduce((sum, a) => sum + a.minutes, 0),
    trainingMinutes: actions
      .filter(
        (a) =>
          a.source === "routine" &&
          state.routines[a.id.split(":")[1]]?.category === "training",
      )
      .reduce((sum, a) => sum + a.minutes, 0),
    teachingMinutes: actions
      .filter(
        (a) =>
          a.source === "routine" &&
          state.routines[a.id.split(":")[1]]?.category === "teaching",
      )
      .reduce((sum, a) => sum + a.minutes, 0),
  };
}
function sessionMinutes(time: string | undefined) {
  const parts = time?.match(/^(\d{2}):(\d{2})[–-](\d{2}):(\d{2})$/);
  if (!parts) return 180;
  const minutes =
    Number(parts[3]) * 60 +
    Number(parts[4]) -
    Number(parts[1]) * 60 -
    Number(parts[2]);
  return minutes > 0 && minutes <= 1440 ? minutes : 180;
}
