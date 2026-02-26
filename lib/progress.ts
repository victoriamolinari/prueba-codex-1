import { GoalStatus, Quarter } from "@/lib/types";

export const calcGoalProgress = (completed: number, total: number): number => {
  if (total === 0) return 0;
  return Math.round((completed / total) * 100);
};

export const calcCompletionPercent = (completed: number, total: number): number => {
  if (total === 0) return 0;
  return Math.round((completed / total) * 100);
};

export const emptyQuarterMap = (): Record<Quarter, number> => ({
  Q1: 0,
  Q2: 0,
  Q3: 0,
  Q4: 0,
});

export const statusOrder: GoalStatus[] = [
  "NOT_STARTED",
  "IN_PROGRESS",
  "COMPLETED",
  "BLOCKED",
];
