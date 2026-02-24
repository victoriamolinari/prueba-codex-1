import { GoalStatus } from '@/lib/domain';

export function deriveStatusFromSubGoals(subGoals: Array<{ status: GoalStatus }>): GoalStatus {
  if (subGoals.length === 0) return 'NOT_STARTED';
  if (subGoals.every((subGoal) => subGoal.status === 'COMPLETED')) return 'COMPLETED';
  if (subGoals.some((subGoal) => subGoal.status === 'BLOCKED')) return 'BLOCKED';
  if (subGoals.some((subGoal) => subGoal.status === 'IN_PROGRESS')) return 'IN_PROGRESS';
  return 'NOT_STARTED';
}

export function getGoalProgress(completed: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((completed / total) * 100);
}

export function safeQuarterFromMonth(month: number): string {
  if (month <= 3) return 'Q1';
  if (month <= 6) return 'Q2';
  if (month <= 9) return 'Q3';
  return 'Q4';
}
