import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { deriveStatusFromSubGoals } from '@/lib/helpers';

export async function PATCH(_: Request, { params }: { params: { id: string } }) {
  const subGoals = await prisma.subGoal.findMany({ where: { goalId: params.id } });
  const status = deriveStatusFromSubGoals(subGoals);
  const goal = await prisma.goal.update({ where: { id: params.id }, data: { status } });

  return NextResponse.json(goal);
}
