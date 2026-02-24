import Link from 'next/link';
import { GoalDTO } from '@/lib/domain';
import { MONTHS } from '@/lib/types';
import { getGoalProgress } from '@/lib/helpers';
import { StatusBadge } from './StatusBadge';
import { ProgressBar } from './ProgressBar';

type Props = {
  goal: GoalDTO;
  onEdit: (goal: GoalDTO) => void;
  onDelete: (id: string) => void;
};

export function GoalCard({ goal, onEdit, onDelete }: Props) {
  const completed = goal.subGoals.filter((subGoal) => subGoal.status === 'COMPLETED').length;
  const progress = getGoalProgress(completed, goal.subGoals.length);

  return (
    <article className="card p-5 space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold">{goal.title}</h3>
          <p className="text-sm text-slate-500">{MONTHS[goal.month - 1]} · {goal.quarter}</p>
        </div>
        <StatusBadge status={goal.status} />
      </div>
      <ProgressBar value={progress} />
      <p className="text-xs text-slate-500">{progress}% completado</p>
      <div className="flex gap-2 text-sm">
        <Link href={`/goals/${goal.id}`} className="rounded-lg border border-slate-200 px-3 py-1">Ver detalle</Link>
        <button onClick={() => onEdit(goal)} className="rounded-lg border border-slate-200 px-3 py-1">Editar</button>
        <button onClick={() => onDelete(goal.id)} className="rounded-lg border border-red-200 px-3 py-1 text-red-600">Eliminar</button>
      </div>
    </article>
  );
}
