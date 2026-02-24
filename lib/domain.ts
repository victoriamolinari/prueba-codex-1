export const GOAL_STATUSES = ['NOT_STARTED', 'IN_PROGRESS', 'COMPLETED', 'BLOCKED'] as const;

export type GoalStatus = (typeof GOAL_STATUSES)[number];

export type SubGoalDTO = {
  id: string;
  title: string;
  status: GoalStatus;
  goalId: string;
  createdAt: string;
  updatedAt: string;
};

export type GoalDTO = {
  id: string;
  title: string;
  description: string | null;
  month: number;
  quarter: string;
  status: GoalStatus;
  createdAt: string;
  updatedAt: string;
  subGoals: SubGoalDTO[];
};
