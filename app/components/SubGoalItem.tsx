import { GoalStatus, SubGoal } from "@/lib/types";
import { StatusBadge } from "./StatusBadge";

const statusOptions: Array<{ value: GoalStatus; label: string }> = [
  { value: "NOT_STARTED", label: "No iniciada" },
  { value: "IN_PROGRESS", label: "En progreso" },
  { value: "COMPLETED", label: "Completada" },
  { value: "BLOCKED", label: "Bloqueada" },
];

type Props = {
  subGoal: SubGoal;
  onStatusChange: (status: GoalStatus) => void;
  onEdit: (title: string) => void;
  onDelete: () => void;
};

export const SubGoalItem = ({
  subGoal,
  onStatusChange,
  onEdit,
  onDelete,
}: Props) => {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-white p-4">
      <div className="flex flex-col gap-1">
        <p className="text-sm font-semibold text-foreground">{subGoal.title}</p>
        <StatusBadge status={subGoal.status} />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <select
          value={subGoal.status}
          onChange={(event) => onStatusChange(event.target.value as GoalStatus)}
          className="rounded-full border border-border bg-white px-3 py-2 text-xs"
        >
          {statusOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <button
          onClick={() => {
            const nextTitle = window.prompt("Editar sub-meta", subGoal.title);
            if (nextTitle && nextTitle.trim()) {
              onEdit(nextTitle.trim());
            }
          }}
          className="rounded-full border border-border px-3 py-2 text-xs font-semibold text-foreground"
        >
          Editar
        </button>
        <button
          onClick={onDelete}
          className="rounded-full border border-red-200 px-3 py-2 text-xs font-semibold text-red-600"
        >
          Eliminar
        </button>
      </div>
    </div>
  );
};
