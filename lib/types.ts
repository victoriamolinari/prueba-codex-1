export type GoalStatus = "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED" | "BLOCKED";
export type Quarter = "Q1" | "Q2" | "Q3" | "Q4";

export type SubGoal = {
  id: string;
  title: string;
  status: GoalStatus;
  dueDate?: string | null;
  goalId: string;
  createdAt: string;
  updatedAt: string;
};

export type Goal = {
  id: string;
  title: string;
  description?: string | null;
  dueDate?: string | null;
  month: number;
  quarter?: Quarter | null;
  status: GoalStatus;
  statusManual?: number | null;
  createdAt: string;
  updatedAt: string;
  subGoals: SubGoal[];
};

export type ProgressSummary = {
  annualPercent: number;
  quarterPercents: Record<Quarter, number>;
  monthPercents: Record<number, number>;
};
