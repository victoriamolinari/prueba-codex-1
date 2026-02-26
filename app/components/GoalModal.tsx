"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Goal, GoalStatus, Quarter } from "@/lib/types";

const monthToQuarter = (month: number): Quarter => {
  if (month <= 3) return "Q1";
  if (month <= 6) return "Q2";
  if (month <= 9) return "Q3";
  return "Q4";
};

type Props = {
  open: boolean;
  initial?: Goal | null;
  onClose: () => void;
  onSubmit: (payload: {
    title: string;
    dueDate: string;
    month: number;
    quarter: Quarter;
    status: GoalStatus;
    statusManual: boolean;
  }) => void;
};

export const GoalModal = ({ open, initial, onClose, onSubmit }: Props) => {
  if (!open) return null;

  const [title, setTitle] = useState(initial?.title ?? "");
  const [dueDate, setDueDate] = useState(initial?.dueDate ?? "");
  const [status, setStatus] = useState<GoalStatus>("NOT_STARTED");
  const [statusTouched, setStatusTouched] = useState(false);

  useEffect(() => {
    setTitle(initial?.title ?? "");
    setDueDate(initial?.dueDate ?? "");
    setStatus(initial?.status ?? "NOT_STARTED");
    setStatusTouched(false);
  }, [initial, open]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const titleValue = title.trim();
    const dueDateValue = dueDate.trim();

    if (!titleValue || !dueDateValue) return;
    const month = new Date(dueDateValue).getMonth() + 1;
    const quarter = monthToQuarter(month);
    const finalStatus = statusTouched ? status : status;
    const manualFlag = statusTouched ? true : Boolean(initial?.statusManual);

    onSubmit({
      title: titleValue,
      dueDate: dueDateValue,
      month,
      quarter,
      status: finalStatus,
      statusManual: manualFlag,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-[0_16px_40px_rgba(15,23,42,0.12)]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-lg font-semibold text-foreground">
              {initial ? "Editar meta" : "Nueva meta"}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-full border border-border px-3 py-1 text-xs font-semibold text-muted"
          >
            Cerrar
          </button>
        </div>

        <form className="mt-4 space-y-3" onSubmit={handleSubmit}>
          <input
            name="title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Título"
            className="w-full rounded-xl border border-border bg-white px-3 py-2 text-sm"
            required
          />
          <div>
            <label className="text-xs font-semibold text-muted">
              Fecha de finalización
            </label>
            <input
              name="dueDate"
              type="date"
              value={dueDate}
              onChange={(event) => setDueDate(event.target.value)}
              className="mt-2 w-full rounded-xl border border-border bg-white px-3 py-2 text-sm"
              required
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-muted">Estado</label>
            <select
              value={status}
              onChange={(event) => {
                setStatus(event.target.value as GoalStatus);
                setStatusTouched(true);
              }}
              className="mt-2 w-full rounded-xl border border-border bg-white px-3 py-2 text-sm"
            >
              <option value="NOT_STARTED">No iniciada</option>
              <option value="IN_PROGRESS">En progreso</option>
              <option value="COMPLETED">Completada</option>
              <option value="BLOCKED">Bloqueada</option>
            </select>
          </div>

          <button
            type="submit"
            className="w-full rounded-full bg-foreground px-4 py-2 text-xs font-semibold text-white"
          >
            {initial ? "Guardar cambios" : "Crear meta"}
          </button>
        </form>
      </div>
    </div>
  );
};
