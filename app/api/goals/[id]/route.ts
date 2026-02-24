import { GoalStatus } from '@prisma/client';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { deriveStatusFromSubGoals, safeQuarterFromMonth } from '@/lib/helpers';

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  const goal = await prisma.goal.findUnique({
    where: { id: params.id },
    include: { subGoals: true }
  });

  if (!goal) {
    return NextResponse.json({ error: 'Meta no encontrada.' }, { status: 404 });
  }

  return NextResponse.json(goal);
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await request.json();
    const title = String(body.title || '').trim();
    const description = body.description ? String(body.description).trim() : null;
    const month = Number(body.month);
    const quarter = body.quarter || safeQuarterFromMonth(month);

    if (!title || Number.isNaN(month) || month < 1 || month > 12) {
      return NextResponse.json({ error: 'Datos inválidos.' }, { status: 400 });
    }

    const existingSubGoals = await prisma.subGoal.findMany({ where: { goalId: params.id } });
    const status = deriveStatusFromSubGoals(existingSubGoals);

    const updated = await prisma.goal.update({
      where: { id: params.id },
      data: { title, description, month, quarter, status },
      include: { subGoals: true }
    });

    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: 'No se pudo actualizar la meta.' }, { status: 500 });
  }
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  try {
    await prisma.goal.delete({ where: { id: params.id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'No se pudo eliminar la meta.' }, { status: 500 });
  }
}
