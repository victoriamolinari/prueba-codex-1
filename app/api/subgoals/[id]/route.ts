import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { parseStatus } from "@/lib/validation";
import { recalculateGoalStatus } from "@/lib/recalculate";

type Params = { params: Promise<{ id: string }> };

export const PUT = async (request: Request, { params }: Params) => {
  try {
    const resolved = await params;
    const body = await request.json();
    const title = typeof body.title === "string" ? body.title.trim() : null;
    const status = body.status !== undefined ? parseStatus(body.status) : null;
    const dueDate =
      typeof body.dueDate === "string" && body.dueDate.trim()
        ? body.dueDate.trim()
        : null;

    const data: string[] = [];
    const paramsList: Array<string | null> = [];

    if (title !== null) {
      data.push("title = ?");
      paramsList.push(title);
    }
    if (status !== null) {
      data.push("status = ?");
      paramsList.push(status);
    }
    if (dueDate !== null) {
      data.push("dueDate = ?");
      paramsList.push(dueDate);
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

    const existing = db
      .prepare("SELECT goalId FROM subgoals WHERE id = ?")
      .get(resolved.id) as { goalId: string } | undefined;

    if (!existing) {
      return NextResponse.json({ error: "Sub-goal not found." }, { status: 404 });
    }

    db.prepare(`UPDATE subgoals SET ${data.join(", ")} WHERE id = ?`).run(
      ...paramsList
    );

    recalculateGoalStatus(existing.goalId);

    const updated = db
      .prepare("SELECT * FROM subgoals WHERE id = ?")
      .get(resolved.id);

    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to update sub-goal." },
      { status: 500 }
    );
  }
};

export const DELETE = async (_request: Request, { params }: Params) => {
  try {
    const resolved = await params;
    const existing = db
      .prepare("SELECT goalId FROM subgoals WHERE id = ?")
      .get(resolved.id) as { goalId: string } | undefined;

    if (!existing) {
      return NextResponse.json({ error: "Sub-goal not found." }, { status: 404 });
    }

    db.prepare("DELETE FROM subgoals WHERE id = ?").run(resolved.id);
    recalculateGoalStatus(existing.goalId);

    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to delete sub-goal." },
      { status: 500 }
    );
  }
};
