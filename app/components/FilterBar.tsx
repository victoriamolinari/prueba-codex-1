import { GoalStatus, Quarter } from "@/lib/types";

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

const statusOptions: Array<{ value: GoalStatus; label: string }> = [
  { value: "NOT_STARTED", label: "No iniciada" },
  { value: "IN_PROGRESS", label: "En progreso" },
  { value: "COMPLETED", label: "Completada" },
  { value: "BLOCKED", label: "Bloqueada" },
];

const quarterOptions: Quarter[] = ["Q1", "Q2", "Q3", "Q4"];

type Props = {
  month: number | null;
  quarter: Quarter | null;
  status: GoalStatus | null;
  onChange: (filters: {
    month: number | null;
    quarter: Quarter | null;
    status: GoalStatus | null;
  }) => void;
  onClear: () => void;
};

export const FilterBar = ({ month, quarter, status, onChange, onClear }: Props) => {
  return (
    <div className="flex flex-wrap items-end gap-4 rounded-2xl border border-border bg-card p-5 shadow-[0_8px_24px_rgba(15,23,42,0.04)]">
      <div className="flex flex-col gap-2">
        <label className="text-xs font-semibold text-muted">Mes</label>
        <select
          value={month ?? ""}
          onChange={(event) =>
            onChange({
              month: event.target.value ? Number(event.target.value) : null,
              quarter,
              status,
            })
          }
          className="rounded-xl border border-border bg-white px-3 py-2 text-sm"
        >
          <option value="">Todos</option>
          {monthNames.map((name, index) => (
            <option key={name} value={index + 1}>
              {name}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-xs font-semibold text-muted">Quarter</label>
        <select
          value={quarter ?? ""}
          onChange={(event) =>
            onChange({
              month,
              quarter: event.target.value ? (event.target.value as Quarter) : null,
              status,
            })
          }
          className="rounded-xl border border-border bg-white px-3 py-2 text-sm"
        >
          <option value="">Todos</option>
          {quarterOptions.map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-xs font-semibold text-muted">Estado</label>
        <select
          value={status ?? ""}
          onChange={(event) =>
            onChange({
              month,
              quarter,
              status: event.target.value
                ? (event.target.value as GoalStatus)
                : null,
            })
          }
          className="rounded-xl border border-border bg-white px-3 py-2 text-sm"
        >
          <option value="">Todos</option>
          {statusOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <button
        onClick={onClear}
        className="ml-auto rounded-full border border-border px-4 py-2 text-xs font-semibold text-foreground transition hover:bg-gray-50"
      >
        Limpiar filtros
      </button>
    </div>
  );
};
