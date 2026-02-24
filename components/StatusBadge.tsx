import { GoalStatus } from '@/lib/domain';

const statusStyles: Record<GoalStatus, string> = {
  NOT_STARTED: 'bg-slate-100 text-slate-700',
  IN_PROGRESS: 'bg-blue-100 text-blue-700',
  COMPLETED: 'bg-emerald-100 text-emerald-700',
  BLOCKED: 'bg-red-100 text-red-700'
};

export function StatusBadge({ status }: { status: GoalStatus }) {
  return <span className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyles[status]}`}>{status}</span>;
}
