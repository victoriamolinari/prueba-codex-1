import Link from "next/link";
import { Goal } from "@/lib/types";
import { StatusBadge } from "./StatusBadge";
import { ProgressBar } from "./ProgressBar";

const monthNames = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
];

type Props = {
  goal: Goal;
  progress: number;
  onEdit: (goal: Goal) => void;
  onDelete: (goal: Goal) => void;
};

export const GoalCard = ({ goal, progress, onEdit, onDelete }: Props) => {
  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-[0_8px_24px_rgba(15,23,42,0.05)]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-foreground">{goal.title}</h3>
          <p className="text-sm text-muted">
            {monthNames[goal.month - 1]} · {goal.quarter ?? "Sin quarter"}
          </p>
        </div>
        <StatusBadge status={goal.status} />
      </div>

      <div className="mt-4 space-y-2">
        <div className="flex items-center justify-between text-xs text-muted">
          <span>Progreso</span>
          <span>{progress}%</span>
        </div>
        <ProgressBar value={progress} />
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        <Link
          href={`/goals/${goal.id}`}
          className="rounded-full border border-border px-4 py-2 text-xs font-semibold text-foreground transition hover:bg-gray-50"
        >
          Ver detalle
        </Link>
        <button
          onClick={() => onEdit(goal)}
          className="rounded-full border border-border px-4 py-2 text-xs font-semibold text-foreground transition hover:bg-gray-50"
        >
          Editar
        </button>
        <button
          onClick={() => onDelete(goal)}
          className="rounded-full border border-red-200 px-4 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50"
        >
          Eliminar
        </button>
      </div>
    </div>
  );
};
