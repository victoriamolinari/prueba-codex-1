import { db } from "@/lib/db";
import { GoalStatus } from "@/lib/types";
import { computeGoalStatus } from "@/lib/status";

export const recalculateGoalStatus = (goalId: string): GoalStatus => {
  const rows = db
    .prepare("SELECT status FROM subgoals WHERE goalId = ?")
    .all(goalId) as Array<{ status: GoalStatus }>;

  const nextStatus = computeGoalStatus(rows.map((row) => row.status));
  const now = new Date().toISOString();

  db.prepare("UPDATE goals SET status = ?, updatedAt = ? WHERE id = ?").run(
    nextStatus,
    now,
    goalId
  );

  return nextStatus;
};
