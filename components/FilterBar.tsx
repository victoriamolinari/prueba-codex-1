import { GoalStatus } from '@/lib/domain';
import { MONTHS, QUARTERS, STATUSES } from '@/lib/types';

type Props = {
  month: string;
  quarter: string;
  status: string;
  onChange: (key: 'month' | 'quarter' | 'status', value: string) => void;
  onClear: () => void;
};

export function FilterBar({ month, quarter, status, onChange, onClear }: Props) {
  return (
    <div className="card p-4">
      <div className="grid gap-3 md:grid-cols-4">
        <select value={month} onChange={(e) => onChange('month', e.target.value)} className="rounded-xl border border-slate-200 p-2">
          <option value="">Todos los meses</option>
          {MONTHS.map((name, i) => (
            <option key={name} value={i + 1}>{name}</option>
          ))}
        </select>

        <select value={quarter} onChange={(e) => onChange('quarter', e.target.value)} className="rounded-xl border border-slate-200 p-2">
          <option value="">Todos los quarters</option>
          {QUARTERS.map((q) => (
            <option key={q} value={q}>{q}</option>
          ))}
        </select>

        <select value={status} onChange={(e) => onChange('status', e.target.value)} className="rounded-xl border border-slate-200 p-2">
          <option value="">Todos los estados</option>
          {STATUSES.map((st: GoalStatus) => (
            <option key={st} value={st}>{st}</option>
          ))}
        </select>

        <button onClick={onClear} className="rounded-xl bg-slate-800 px-3 py-2 text-white">Limpiar filtros</button>
      </div>
    </div>
  );
}
