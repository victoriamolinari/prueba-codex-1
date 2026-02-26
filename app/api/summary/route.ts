import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { calcCompletionPercent, emptyQuarterMap } from "@/lib/progress";
import { GoalStatus, Quarter } from "@/lib/types";

export const GET = async () => {
  const goals = db
    .prepare("SELECT id, status, month, quarter FROM goals")
    .all() as Array<{ id: string; status: GoalStatus; month: number; quarter: Quarter | null }>;

  const totalGoals = goals.length;
  const completedGoals = goals.filter((g) => g.status === "COMPLETED").length;

  const monthPercents: Record<number, number> = {};
  for (let month = 1; month <= 12; month += 1) {
    const monthGoals = goals.filter((g) => g.month === month);
    const completed = monthGoals.filter((g) => g.status === "COMPLETED").length;
    monthPercents[month] = calcCompletionPercent(completed, monthGoals.length);
  }

  const quarterPercents = emptyQuarterMap();
  for (const quarter of Object.keys(quarterPercents) as Quarter[]) {
    const quarterGoals = goals.filter((g) => g.quarter === quarter);
    const completed = quarterGoals.filter((g) => g.status === "COMPLETED").length;
    quarterPercents[quarter] = calcCompletionPercent(
      completed,
      quarterGoals.length
    );
  }

  return NextResponse.json({
    annualPercent: calcCompletionPercent(completedGoals, totalGoals),
    quarterPercents,
    monthPercents,
  });
};
