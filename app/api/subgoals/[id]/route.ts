import { GoalStatus } from '@prisma/client';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { deriveStatusFromSubGoals } from '@/lib/helpers';

async function refreshGoalStatus(goalId: string) {
  const subGoals = await prisma.subGoal.findMany({ where: { goalId } });
  await prisma.goal.update({
    where: { id: goalId },
    data: { status: deriveStatusFromSubGoals(subGoals) }
  });
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await request.json();
    const title = String(body.title || '').trim();
    const status = body.status as GoalStatus;

    const subGoal = await prisma.subGoal.update({
      where: { id: params.id },
      data: {
        ...(title ? { title } : {}),
        ...(status ? { status } : {})
      }
    });

    await refreshGoalStatus(subGoal.goalId);

    return NextResponse.json(subGoal);
  } catch {
    return NextResponse.json({ error: 'No se pudo actualizar la sub-meta.' }, { status: 500 });
  }
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  try {
    const subGoal = await prisma.subGoal.delete({ where: { id: params.id } });
    await refreshGoalStatus(subGoal.goalId);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'No se pudo eliminar la sub-meta.' }, { status: 500 });
  }
}
