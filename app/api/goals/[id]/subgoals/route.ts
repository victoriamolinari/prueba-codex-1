import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { deriveStatusFromSubGoals } from '@/lib/helpers';

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await request.json();
    const title = String(body.title || '').trim();
    if (!title) {
      return NextResponse.json({ error: 'El título es obligatorio.' }, { status: 400 });
    }

    const subGoal = await prisma.subGoal.create({
      data: {
        goalId: params.id,
        title,
        status: 'NOT_STARTED'
      }
    });

    const subGoals = await prisma.subGoal.findMany({ where: { goalId: params.id } });
    await prisma.goal.update({
      where: { id: params.id },
      data: { status: deriveStatusFromSubGoals(subGoals) }
    });

    return NextResponse.json(subGoal, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'No se pudo crear la sub-meta.' }, { status: 500 });
  }
}
