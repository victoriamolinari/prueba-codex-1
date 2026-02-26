import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { parseMonth, parseQuarter, parseStatus } from "@/lib/validation";
import { Goal, GoalStatus, SubGoal } from "@/lib/types";

const buildGoalsWithSubGoals = (goals: Goal[]) => {
  if (goals.length === 0) return [];
  const ids = goals.map((goal) => goal.id);
  const placeholders = ids.map(() => "?").join(",");
  const subGoals = db
    .prepare(`SELECT * FROM subgoals WHERE goalId IN (${placeholders})`)
    .all(...ids) as SubGoal[];

  const grouped = new Map<string, SubGoal[]>();
  for (const sub of subGoals) {
    const list = grouped.get(sub.goalId) ?? [];
    list.push(sub);
    grouped.set(sub.goalId, list);
  }

  return goals.map((goal) => ({
    ...goal,
    subGoals: grouped.get(goal.id) ?? [],
  }));
};

export const GET = async (request: Request) => {
  const { searchParams } = new URL(request.url);
  const month = parseMonth(searchParams.get("month"));
  const quarter = parseQuarter(searchParams.get("quarter"));
  const status = parseStatus(searchParams.get("status"));

  const where: string[] = [];
  const params: Array<string | number> = [];

  if (month) {
    where.push("month = ?");
    params.push(month);
  }
  if (quarter) {
    where.push("quarter = ?");
    params.push(quarter);
  }
  if (status) {
    where.push("status = ?");
    params.push(status);
  }

  const query = `SELECT * FROM goals ${
    where.length ? `WHERE ${where.join(" AND ")}` : ""
  } ORDER BY month ASC, createdAt DESC`;

  const goals = db.prepare(query).all(...params) as Goal[];

  return NextResponse.json(buildGoalsWithSubGoals(goals));
};

export const POST = async (request: Request) => {
  try {
    const body = await request.json();
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const description =
      typeof body.description === "string" ? body.description.trim() : null;
    const month = parseMonth(body.month);
    const quarter = parseQuarter(body.quarter);
    const dueDate =
      typeof body.dueDate === "string" && body.dueDate.trim()
        ? body.dueDate.trim()
        : null;
    const status =
      typeof body.status === "string" ? (body.status as GoalStatus) : null;
    const statusManual = body.statusManual ? 1 : 0;

    if (!title || !month || !dueDate) {
      return NextResponse.json(
        { error: "Title, dueDate and valid month are required." },
        { status: 400 }
      );
    }

    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    db.prepare(
      `INSERT INTO goals (id, title, description, dueDate, month, quarter, status, statusManual, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      id,
      title,
      description,
      dueDate,
      month,
      quarter,
      (status ?? "NOT_STARTED") satisfies GoalStatus,
      statusManual,
      now,
      now
    );

    const goal = db
      .prepare("SELECT * FROM goals WHERE id = ?")
      .get(id) as Goal;

    return NextResponse.json({ ...goal, subGoals: [] }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to create goal." },
      { status: 500 }
    );
  }
};
