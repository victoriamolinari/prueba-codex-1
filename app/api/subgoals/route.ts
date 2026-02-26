import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { parseStatus } from "@/lib/validation";
import { recalculateGoalStatus } from "@/lib/recalculate";

export const POST = async (request: Request) => {
  try {
    const body = await request.json();
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const goalId = typeof body.goalId === "string" ? body.goalId : "";
    const status = parseStatus(body.status) ?? "NOT_STARTED";
    const dueDate =
      typeof body.dueDate === "string" && body.dueDate.trim()
        ? body.dueDate.trim()
        : null;

    if (!title || !goalId) {
      return NextResponse.json(
        { error: "Title and goalId are required." },
        { status: 400 }
      );
    }

    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    db.prepare(
      `INSERT INTO subgoals (id, title, status, dueDate, goalId, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).run(id, title, status, dueDate, goalId, now, now);

    recalculateGoalStatus(goalId);

    return NextResponse.json(
      { id, title, status, dueDate, goalId, createdAt: now, updatedAt: now },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to create sub-goal." },
      { status: 500 }
    );
  }
};
