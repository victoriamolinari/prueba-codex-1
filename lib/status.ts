import { GoalStatus } from "@/lib/types";

export const computeGoalStatus = (subStatuses: GoalStatus[]): GoalStatus => {
  if (subStatuses.length === 0) {
    return "NOT_STARTED";
  }
  if (subStatuses.every((s) => s === "COMPLETED")) {
    return "COMPLETED";
  }
  if (subStatuses.some((s) => s === "IN_PROGRESS")) {
    return "IN_PROGRESS";
  }
  if (subStatuses.some((s) => s === "BLOCKED")) {
    return "BLOCKED";
  }
  return "NOT_STARTED";
};
