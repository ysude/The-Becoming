import type { Area } from "../../types";

export type ActionStatus = "open" | "done" | "skipped";
export interface PlanAction {
  id: string;
  date: string;
  title: string;
  instruction: string;
  minimum: string;
  area: Area;
  time: string;
  minutes: number;
  source: "daily" | "routine" | "bootcamp" | "custom";
  hidden: boolean;
}
export interface ActionLog {
  status: ActionStatus;
  notes: string;
}
export interface Routine {
  id: string;
  title: string;
  instruction: string;
  area: Area;
  weekdays: number[]; // Monday = 0
  time: string;
  minutes: number;
  enabled: boolean;
  reviewWeek: boolean;
  until: string;
  category: "training" | "teaching" | "life";
}
export interface CyclePlan {
  outcomes: string;
  evidence: string;
  review: string;
  nextPriorities: string;
}
export interface WeekPlan {
  focus: string;
  outcomes: string;
  review: string;
}
/** Additive v1 fields: old backups acquire these defaults without moving old dates. */
export interface PlanningState {
  cyclePlans: Record<string, CyclePlan>;
  weekPlans: Record<string, WeekPlan>;
  routines: Record<string, Routine>;
  planActions: Record<string, PlanAction>;
  actionLogs: Record<string, ActionLog>;
}
