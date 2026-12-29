import { expect, it } from "vitest";
import { freshState, emptyDay } from "../../lib/storage";
import { changes, mergeStates } from "./merge";
it("merges different fields of one daily task and different journal dates", () => {
  const base = freshState();
  base.days["2027-01-01"] = emptyDay();
  const a = structuredClone(base),
    b = structuredClone(base);
  a.days["2027-01-01"].status = "done";
  b.days["2027-01-01"].notes = "observation";
  a.journal["2027-01-01"] = "A";
  b.journal["2027-01-02"] = "B";
  const result = mergeStates(base, a, b);
  expect(result.conflicts).toEqual([]);
  expect(result.data.days["2027-01-01"]).toMatchObject({
    status: "done",
    notes: "observation",
  });
  expect(result.data.journal).toEqual({ ...a.journal, ...b.journal });
});
it("merges independent habit checks by membership", () => {
  const base = freshState(),
    a = structuredClone(base),
    b = structuredClone(base);
  a.habits[0].checks.push("2027-01-01");
  b.habits[0].checks.push("2027-01-02");
  expect(mergeStates(base, a, b).data.habits[0].checks).toEqual([
    "2027-01-01",
    "2027-01-02",
  ]);
});
it("tracks deletion without resurrecting an unchanged record on another device", () => {
  const base = freshState(),
    a = structuredClone(base),
    b = structuredClone(base);
  a.habits.splice(0, 1);
  b.journal["2027-01-01"] = "new";
  const result = mergeStates(base, a, b);
  expect(result.conflicts).toEqual([]);
  expect(result.data.habits.map((h) => h.id)).toEqual(["pause"]);
  expect(changes(base, a).deleted).toEqual(["habits/korean"]);
});
it("prompts on delete-versus-edit and preserves independent edits for both choices", () => {
  const base = freshState(),
    a = structuredClone(base),
    b = structuredClone(base);
  a.habits.splice(0, 1);
  b.habits[0].title = "renamed";
  b.journal["2027-01-02"] = "keep";
  expect(mergeStates(base, a, b).conflicts).toContain("habits/korean");
  expect(mergeStates(base, a, b, "local").data.habits).toHaveLength(1);
  expect(
    mergeStates(base, a, b, "remote").data.habits.find((h) => h.id === "korean")
      ?.title,
  ).toBe("renamed");
  expect(mergeStates(base, a, b, "local").data.journal["2027-01-02"]).toBe(
    "keep",
  );
});
it("deduplicates stable IDs and refuses a merge that exceeds the three-goal limit", () => {
  const base = freshState();
  const goal = {
    id: "1",
    title: "test",
    why: "",
    baseline: "",
    target: "",
    area: "career" as const,
    progress: 0,
  };
  const a = { ...base, goals: [goal] },
    b = structuredClone(a);
  expect(mergeStates(base, a, b).data.goals).toHaveLength(1);
  a.goals.push({ ...goal, id: "2" });
  b.goals.push({ ...goal, id: "3" }, { ...goal, id: "4" });
  expect(mergeStates(base, a, b).conflicts).toContain("workspace/validation");
});
