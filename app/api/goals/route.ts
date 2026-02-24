import { GoalStatus } from '@prisma/client';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { deriveStatusFromSubGoals, safeQuarterFromMonth } from '@/lib/helpers';

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const month = params.get('month');
  const quarter = params.get('quarter');
  const status = params.get('status') as GoalStatus | null;

  const goals = await prisma.goal.findMany({
    where: {
      ...(month ? { month: Number(month) } : {}),
      ...(quarter ? { quarter } : {}),
      ...(status ? { status } : {})
    },
    include: { subGoals: true },
    orderBy: [{ month: 'asc' }, { createdAt: 'desc' }]
  });

  return NextResponse.json(goals);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const title = String(body.title || '').trim();
    const description = body.description ? String(body.description).trim() : null;
    const month = Number(body.month);

    if (!title || Number.isNaN(month) || month < 1 || month > 12) {
      return NextResponse.json({ error: 'Datos inválidos.' }, { status: 400 });
    }

    const quarter = body.quarter || safeQuarterFromMonth(month);
    const subGoalTitles = Array.isArray(body.subGoals)
      ? body.subGoals.map((item: string) => String(item).trim()).filter(Boolean)
      : [];

    const derivedStatus = deriveStatusFromSubGoals(
      subGoalTitles.map(() => ({ status: 'NOT_STARTED' as GoalStatus }))
    );

    const goal = await prisma.goal.create({
      data: {
        title,
        description,
        month,
        quarter,
        status: derivedStatus,
        subGoals: {
          create: subGoalTitles.map((subTitle: string) => ({ title: subTitle, status: 'NOT_STARTED' }))
        }
      },
      include: { subGoals: true }
    });

    return NextResponse.json(goal, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'No se pudo crear la meta.' }, { status: 500 });
  }
}
