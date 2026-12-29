import { describe, it, expect } from "vitest";
import { dailyTasks } from "../content/dailyTasks";
import { addDays, cycleDates, scheduled, sessionDates } from "./dates";
import { emptyDay, freshState, parseState, progress } from "./storage";
describe("canonical challenge", () => {
  it("contains 90 complete unique consecutive days", () => {
    expect(dailyTasks).toHaveLength(90);
    expect(new Set(dailyTasks.map((t) => t.title)).size).toBe(90);
    expect(new Set(dailyTasks.map((t) => t.instruction)).size).toBe(90);
    dailyTasks.forEach((t, i) => {
      expect(t.date).toBe(addDays("2027-01-01", i));
      expect(t.day).toBe(i + 1);
      expect(t.week).toBe(Math.floor(i / 7) + 1);
      expect(t.instruction.length).toBeGreaterThan(65);
      expect(t.minimumVersion.length).toBeGreaterThan(15);
      expect(t.reflectionQuestions.length).toBeGreaterThanOrEqual(2);
      expect(t.areas.length).toBeGreaterThan(0);
    });
    expect(dailyTasks.at(-1)?.date).toBe("2027-03-31");
    expect(dailyTasks.filter((t) => t.week === 13)).toHaveLength(6);
  });
  it("handles month boundaries", () => {
    expect(addDays("2027-01-31", 1)).toBe("2027-02-01");
    expect(addDays("2027-02-28", 1)).toBe("2027-03-01");
    expect(cycleDates[84]).toBe("2027-03-26");
  });
});
describe("bootcamp schedule", () => {
  it("starts Monday Jan 4, continues Saturday, and ends within May 20", () => {
    expect(sessionDates[0]).toBe("2027-01-04");
    expect(scheduled("2027-01-02")).toBe(false);
    expect(scheduled("2027-01-09")).toBe(true);
    expect(scheduled("2027-01-05")).toBe(false);
    expect(sessionDates.at(-1)).toBe("2027-05-17");
    expect(scheduled("2027-05-22")).toBe(false);
  });
});
describe("storage and progress", () => {
  it("round trips real edits and excludes skips from completion", () => {
    const state = freshState();
    state.days["2027-01-01"] = {
      ...emptyDay(),
      status: "done",
      notes: "Türkçe not",
      answers: ["Bir adım"],
    };
    state.days["2027-01-02"] = { ...emptyDay(), status: "skipped" };
    state.journal["2027-01-01"] = "Yerel günlük";
    expect(parseState(JSON.stringify(state))).toEqual(state);
    expect(progress(state.days)).toBe(1);
    expect(progress({})).toBe(0);
  });
  it("rejects malformed backups", () => {
    expect(() => parseState("{}")).toThrow();
    expect(() => parseState("{")).toThrow();
    const state = freshState();
    expect(() =>
      parseState(
        JSON.stringify({
          ...state,
          habits: [{ id: "x", title: "y", checks: 1 }],
        }),
      ),
    ).toThrow();
    expect(() =>
      parseState(
        JSON.stringify({
          ...state,
          days: { "2027-01-01": { status: "fake" } },
        }),
      ),
    ).toThrow();
  });
});
it("rejects out-of-cycle dates and invalid review keys", () => {
  expect(() =>
    parseState(
      JSON.stringify({ ...freshState(), journal: { "2028-01-01": "invalid" } }),
    ),
  ).toThrow();
  expect(() =>
    parseState(
      JSON.stringify({ ...freshState(), reviews: { "14": "invalid" } }),
    ),
  ).toThrow();
});
it("reaches 100 percent only after all 90 days are completed", () => {
  expect(
    progress(
      Object.fromEntries(
        cycleDates.map((d) => [d, { ...emptyDay(), status: "done" as const }]),
      ),
    ),
  ).toBe(100);
});
