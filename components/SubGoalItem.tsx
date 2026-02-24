import { GoalStatus, SubGoalDTO } from '@/lib/domain';
import { StatusBadge } from './StatusBadge';

const transitions: Record<GoalStatus, GoalStatus> = {
  NOT_STARTED: 'IN_PROGRESS',
  IN_PROGRESS: 'COMPLETED',
  COMPLETED: 'NOT_STARTED',
  BLOCKED: 'IN_PROGRESS'
};

type Props = {
  subGoal: SubGoalDTO;
  onUpdate: (subGoalId: string, data: { title?: string; status?: GoalStatus }) => void;
  onDelete: (subGoalId: string) => void;
};

export function SubGoalItem({ subGoal, onUpdate, onDelete }: Props) {
  return (
    <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 p-3">
      <div className="flex-1">
        <p className="text-sm">{subGoal.title}</p>
      </div>
      <StatusBadge status={subGoal.status} />
      <button onClick={() => onUpdate(subGoal.id, { status: transitions[subGoal.status] })} className="text-xs text-blue-700">Toggle</button>
      <button
        onClick={() => {
          const title = prompt('Editar sub-meta', subGoal.title);
          if (title && title.trim()) onUpdate(subGoal.id, { title: title.trim() });
        }}
        className="text-xs text-slate-600"
      >
        Editar
      </button>
      <button onClick={() => onDelete(subGoal.id)} className="text-xs text-red-700">Eliminar</button>
    </div>
  );
}
