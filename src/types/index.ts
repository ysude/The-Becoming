export type Area =
  | "career"
  | "bootcamp"
  | "space-dwarfs"
  | "skating"
  | "korean"
  | "health"
  | "habits"
  | "finances"
  | "relationships"
  | "content"
  | "personal";
export interface DailyTask {
  day: number;
  date: string;
  week: number;
  theme: string;
  title: string;
  intention: string;
  instruction: string;
  minimumVersion: string;
  estimatedMinutes: number;
  reflectionQuestions: string[];
  evidencePrompt: string;
  areas: Area[];
}
export interface DayState {
  status: "open" | "done" | "skipped";
  mode: "minimum" | "standard" | "deep";
  notes: string;
  answers: string[];
}
export interface Goal {
  id: string;
  title: string;
  why: string;
  baseline: string;
  target: string;
  area: Area;
  progress: number;
}
export interface Habit {
  id: string;
  title: string;
  checks: string[];
}
export interface Session {
  cancelled: boolean;
  extra: boolean;
  attended: boolean;
  time: string;
  topic: string;
  assignment: string;
  notes: string;
  practice: string;
  link: string;
  question: string;
}
export interface AreaEntry {
  id: string;
  area: Area;
  date: string;
  title: string;
  notes: string;
  next: string;
  link: string;
  status: string;
  milestone: string;
  priority: string;
  blocker: string;
  effort: string;
}
export interface CreatorItem {
  id: string;
  title: string;
  pillar: string;
  hook: string;
  story: string;
  shots: string;
  cta: string;
  caption: string;
  date: string;
  status: string;
  clip: string;
}
import type { PlanningState } from "../features/planning/types";
export interface AppState extends PlanningState {
  version: 1;
  days: Record<string, DayState>;
  goals: Goal[];
  habits: Habit[];
  sessions: Record<string, Session>;
  entries: AreaEntry[];
  creator: CreatorItem[];
  reviews: Record<string, string>;
  journal: Record<string, string>;
}
