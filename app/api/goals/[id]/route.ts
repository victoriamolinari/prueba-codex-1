import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { parseMonth, parseQuarter } from "@/lib/validation";
import { Goal, SubGoal } from "@/lib/types";

type Params = { params: Promise<{ id: string }> };

const getGoalWithSubGoals = (id: string) => {
  const goal = db.prepare("SELECT * FROM goals WHERE id = ?").get(id) as
    | Goal
    | undefined;
  if (!goal) return null;

  const subGoals = db
    .prepare("SELECT * FROM subgoals WHERE goalId = ?")
    .all(id) as SubGoal[];

  return { ...goal, subGoals };
};

export const GET = async (_request: Request, { params }: Params) => {
  const resolved = await params;
  const goal = getGoalWithSubGoals(resolved.id);

  if (!goal) {
    return NextResponse.json({ error: "Goal not found." }, { status: 404 });
  }

  return NextResponse.json(goal);
};

export const PUT = async (request: Request, { params }: Params) => {
  try {
    const resolved = await params;
    const body = await request.json();
    const title = typeof body.title === "string" ? body.title.trim() : null;
    const description =
      typeof body.description === "string" ? body.description.trim() : null;
    const dueDate =
      typeof body.dueDate === "string" && body.dueDate.trim()
        ? body.dueDate.trim()
        : null;
    const status =
      typeof body.status === "string" ? body.status.trim() : null;
    const statusManual =
      body.statusManual !== undefined ? (body.statusManual ? 1 : 0) : null;
    const month = body.month !== undefined ? parseMonth(body.month) : null;
    const quarter = body.quarter !== undefined ? parseQuarter(body.quarter) : null;

    if (body.month !== undefined && month === null) {
      return NextResponse.json({ error: "Mes inválido." }, { status: 400 });
    }

    if (body.quarter !== undefined && quarter === null) {
      return NextResponse.json({ error: "Quarter inválido." }, { status: 400 });
    }

    const data: string[] = [];
    const paramsList: Array<string | number | null> = [];

    if (title !== null) {
      data.push("title = ?");
      paramsList.push(title);
    }
    if (description !== null) {
      data.push("description = ?");
      paramsList.push(description);
    }
    if (dueDate !== null) {
      data.push("dueDate = ?");
      paramsList.push(dueDate);
    }
    if (status !== null) {
      data.push("status = ?");
      paramsList.push(status);
    }
    if (statusManual !== null) {
      data.push("statusManual = ?");
      paramsList.push(statusManual);
    }
    if (month !== null) {
      data.push("month = ?");
      paramsList.push(month);
    }
    if (body.quarter !== undefined) {
      data.push("quarter = ?");
      paramsList.push(quarter);
    }

    if (data.length === 0) {
      return NextResponse.json(
        { error: "No valid fields to update." },
        { status: 400 }
      );
    }

    data.push("updatedAt = ?");
    paramsList.push(new Date().toISOString());

    paramsList.push(resolved.id);

    db.prepare(`UPDATE goals SET ${data.join(", ")} WHERE id = ?`).run(
      ...paramsList
    );

    const goal = getGoalWithSubGoals(resolved.id);
    if (!goal) {
      return NextResponse.json({ error: "Goal not found." }, { status: 404 });
    }

    return NextResponse.json(goal);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to update goal." },
      { status: 500 }
    );
  }
};

export const DELETE = async (_request: Request, { params }: Params) => {
  try {
    const resolved = await params;
    db.prepare("DELETE FROM goals WHERE id = ?").run(resolved.id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to delete goal." },
      { status: 500 }
    );
  }
};
