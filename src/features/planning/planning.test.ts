import { describe, expect, it } from "vitest";
import { addDays } from "../../lib/dates";
import {
  emptyDay,
  emptySession,
  freshState,
  parseState,
} from "../../lib/storage";
import { changes, mergeStates } from "../sync/merge";
import { cycles, planDates, planningDay, weekDates } from "./calendar";
import {
  actionsForDate,
  actionNotes,
  actionStatus,
  weekSummary,
} from "./model";
import { dailyTasks } from "../../content/dailyTasks";
import { validPlanTime } from "./validation";

describe("four Monday-based 12+1 cycles", () => {
  it("covers 364 consecutive days, including Jan 1–2 2028, without shifting the original challenge", () => {
    expect(planDates).toHaveLength(364);
    expect(new Set(planDates).size).toBe(364);
    expect(cycles.map((c) => [c.start, c.reviewStart, c.end])).toEqual([
      ["2027-01-04", "2027-03-29", "2027-04-04"],
      ["2027-04-05", "2027-06-28", "2027-07-04"],
      ["2027-07-05", "2027-09-27", "2027-10-03"],
      ["2027-10-04", "2027-12-27", "2028-01-02"],
    ]);
    cycles.forEach((c) => {
      expect(new Date(c.start + "T12:00:00Z").getUTCDay()).toBe(1);
      expect(addDays(c.workEnd, 1)).toBe(c.reviewStart);
      const dates = planDates.filter((d) => planningDay(d)?.cycle.id === c.id);
      expect(dates).toHaveLength(91);
      expect(dates.filter((d) => planningDay(d)?.review)).toHaveLength(7);
    });
    expect(planningDay("2027-01-03")).toBeNull();
    expect(planningDay("2028-01-03")).toBeNull();
    expect(planningDay("2027-04-04")?.week).toBe(13);
    expect(planningDay("2027-04-05")?.week).toBe(1);
  });
});
describe("canonical dated actions", () => {
  it("seeds the user's exact ice and teaching schedule and editable strength/stretch defaults", () => {
    const state = freshState();
    const week = weekDates("2027-01-04").flatMap((d) =>
      actionsForDate(state, d),
    );
    expect(
      week
        .filter((a) => a.id.startsWith("routine:ice-"))
        .map((a) => [a.date, a.time, a.minutes]),
    ).toEqual([
      ["2027-01-05", "09:50–11:10", 80],
      ["2027-01-08", "09:50–11:10", 80],
    ]);
    expect(
      week
        .filter((a) => a.id.startsWith("routine:teach-"))
        .map((a) => [a.date, a.time, a.minutes]),
    ).toEqual([
      ["2027-01-06", "21:25–22:45", 80],
      ["2027-01-10", "09:25–10:05", 40],
      ["2027-01-10", "11:40–12:20", 40],
    ]);
    expect(
      week.filter((a) => a.id.startsWith("routine:stretch:")),
    ).toHaveLength(7);
    expect(
      week.filter((a) => a.id.startsWith("routine:strength:")),
    ).toHaveLength(2);
    expect(week.filter((a) => a.id.startsWith("routine:post:"))).toHaveLength(
      1,
    );
    expect(weekSummary(state, "2027-01-04")).toMatchObject({
      trainingMinutes: 290,
      teachingMinutes: 160,
      done: 0,
    });
    expect(
      new Set(
        planDates.flatMap((d) => actionsForDate(state, d)).map((a) => a.id),
      ).size,
    ).toBe(planDates.flatMap((d) => actionsForDate(state, d)).length);
  });
  it("replaces heavy training with review and next-cycle planning in every 13th week", () => {
    const s = freshState();
    cycles.forEach((c) => {
      const week = weekDates(c.reviewStart).flatMap((d) =>
        actionsForDate(s, d),
      );
      expect(
        week.filter(
          (a) =>
            a.id.startsWith("routine:ice-") ||
            a.id.startsWith("routine:strength:"),
        ),
      ).toHaveLength(0);
      expect(
        week.filter((a) => a.id.startsWith("routine:teach-")),
      ).toHaveLength(3);
      expect(week.filter((a) => a.source === "daily")).toHaveLength(7);
      expect(week.some((a) => a.title === "Sonraki üç sonucu seç")).toBe(true);
    });
  });
  it("respects class cancellations, extra sessions, attendance and Korean habit edits", () => {
    const s = freshState();
    s.sessions["2027-01-04"] = { ...emptySession(), cancelled: true };
    expect(
      actionsForDate(s, "2027-01-04").some((a) => a.source === "bootcamp"),
    ).toBe(false);
    s.sessions["2027-01-05"] = {
      ...emptySession(),
      extra: true,
      time: "16:00–17:00",
      topic: "Kullanıcının konusu",
      attended: true,
    };
    const session = actionsForDate(s, "2027-01-05").find(
      (a) => a.source === "bootcamp",
    )!;
    expect(session.time).toBe("16:00–17:00");
    expect(session.minutes).toBe(60);
    expect(actionStatus(s, session)).toBe("done");
    s.actionLogs[session.id] = { status: "done", notes: "" };
    s.sessions["2027-01-05"].attended = false;
    expect(actionStatus(s, session)).toBe("open");
    const korean = actionsForDate(s, "2027-01-05").find(
      (a) => a.area === "korean",
    )!;
    s.habits[0].checks.push(korean.date);
    expect(actionStatus(s, korean)).toBe("done");
    s.habits[0].checks = [];
    expect(actionStatus(s, korean)).toBe("open");
    expect(
      actionsForDate(s, "2027-05-21").some((a) => a.source === "bootcamp"),
    ).toBe(false);
    expect(
      actionsForDate(s, "2027-05-18").some((a) => a.area === "space-dwarfs"),
    ).toBe(false);
  });
  it("reuses the original daily exercise and its saved status and notes", () => {
    const s = freshState();
    s.days["2027-01-05"] = {
      ...emptyDay(),
      status: "done",
      notes: "Korunan günlük kanıtı",
    };
    const linked = actionsForDate(s, "2027-01-05").find(
      (a) => a.source === "daily",
    )!;
    expect(linked.instruction).toBe(
      dailyTasks.find((t) => t.date === linked.date)?.instruction,
    );
    expect(actionStatus(s, linked)).toBe("done");
    expect(actionNotes(s, linked)).toBe("Korunan günlük kanıtı");
  });
  it("keeps single-day edits ahead of recurrence while preserving stable completion IDs", () => {
    const s = freshState();
    const original = actionsForDate(s, "2027-01-05").find((a) =>
      a.id.startsWith("routine:ice-tue:"),
    )!;
    s.planActions[original.id] = {
      ...original,
      time: "10:30–11:50",
      instruction: "Antrenörle seçilen odak",
    };
    s.actionLogs[original.id] = { status: "done", notes: "Klip kaydı" };
    s.routines["ice-tue"].time = "10:30–11:50";
    expect(
      actionsForDate(s, original.date).find((a) => a.id === original.id)
        ?.instruction,
    ).toBe("Antrenörle seçilen odak");
    expect(actionStatus(s, original)).toBe("done");
    s.planActions[original.id].hidden = true;
    expect(
      actionsForDate(s, original.date).some((a) => a.id === original.id),
    ).toBe(false);
    expect(s.actionLogs[original.id].notes).toBe("Klip kaydı");
  });
});
describe("durable planning data", () => {
  it("migrates old backups additively and round-trips the year boundary", () => {
    const old: Record<string, unknown> = {
      ...freshState(),
      journal: { "2027-01-01": "Korunan not" },
    };
    for (const key of [
      "cyclePlans",
      "weekPlans",
      "routines",
      "planActions",
      "actionLogs",
    ])
      delete old[key];
    const migrated = parseState(JSON.stringify(old));
    expect(migrated.journal["2027-01-01"]).toBe("Korunan not");
    expect(migrated.routines["ice-tue"].minutes).toBe(80);
    migrated.journal["2028-01-02"] = "Döngü kapanışı";
    migrated.weekPlans["2027-12-27"] = {
      focus: "Review",
      outcomes: "Üç öncelik",
      review: "",
    };
    expect(parseState(JSON.stringify(migrated))).toEqual(migrated);
    expect(() =>
      parseState(
        JSON.stringify({
          ...migrated,
          journal: { "2028-01-03": "Sınır dışı" },
        }),
      ),
    ).toThrow();
  });
  it("rejects malformed planning domains, dates, weekdays and durations", () => {
    for (const field of [
      "cyclePlans",
      "weekPlans",
      "routines",
      "planActions",
      "actionLogs",
    ]) {
      expect(() =>
        parseState(JSON.stringify({ ...freshState(), [field]: [] })),
      ).toThrow();
      expect(() =>
        parseState(JSON.stringify({ ...freshState(), [field]: null })),
      ).toThrow();
    }
    const s = freshState();
    s.routines.strength.weekdays = [7];
    expect(() => parseState(JSON.stringify(s))).toThrow();
    s.routines.strength.weekdays = [0];
    s.routines.strength.minutes = -1;
    expect(() => parseState(JSON.stringify(s))).toThrow();
    expect(() =>
      parseState(
        JSON.stringify({
          ...freshState(),
          weekPlans: { "2027-01-05": { focus: "", outcomes: "", review: "" } },
        }),
      ),
    ).toThrow();
    expect(validPlanTime("10:30–11:50")).toBe(true);
    expect(validPlanTime("24:00")).toBe(false);
    expect(validPlanTime("11:50–10:30")).toBe(false);
  });
  it("merges independent planning edits and reports conflicts on the same field", () => {
    const base = freshState(),
      a = structuredClone(base),
      b = structuredClone(base);
    a.weekPlans["2027-01-04"] = {
      focus: "Bir çıktı",
      outcomes: "",
      review: "",
    };
    b.actionLogs["daily:2027-01-04"] = { status: "done", notes: "Kanıt" };
    expect(mergeStates(base, a, b).conflicts).toEqual([]);
    expect(mergeStates(base, a, b).data.weekPlans).toEqual(a.weekPlans);
    expect(changes(base, a).pending).toContain("weekPlans/2027-01-04");
    a.routines["ice-tue"].time = "10:30–11:50";
    b.routines["ice-tue"].time = "09:00–10:20";
    expect(mergeStates(base, a, b).conflicts).toContain(
      "routines/ice-tue/time",
    );
  });
});
