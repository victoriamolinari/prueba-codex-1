import { GoalStatus, Quarter } from "@/lib/types";

export const isValidMonth = (value: number): boolean => value >= 1 && value <= 12;

export const parseQuarter = (value: unknown): Quarter | null => {
  if (value === null || value === undefined || value === "") return null;
  if (value === "Q1" || value === "Q2" || value === "Q3" || value === "Q4") {
    return value;
  }
  return null;
};

export const parseStatus = (value: unknown): GoalStatus | null => {
  if (
    value === "NOT_STARTED" ||
    value === "IN_PROGRESS" ||
    value === "COMPLETED" ||
    value === "BLOCKED"
  ) {
    return value;
  }
  return null;
};

export const parseMonth = (value: unknown): number | null => {
  const num = typeof value === "string" ? Number(value) : (value as number);
  if (Number.isInteger(num) && isValidMonth(num)) {
    return num;
  }
  return null;
};
