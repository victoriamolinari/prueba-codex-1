"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { GoalStatus, SubGoal } from "@/lib/types";

type Props = {
  open: boolean;
  initial?: SubGoal | null;
  onClose: () => void;
  onSubmit: (payload: {
    title: string;
    status: GoalStatus;
    dueDate: string | null;
  }) => void;
};

export const TaskModal = ({ open, initial, onClose, onSubmit }: Props) => {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [status, setStatus] = useState<GoalStatus>(
    initial?.status ?? "NOT_STARTED"
  );
  const [dueDate, setDueDate] = useState(initial?.dueDate ?? "");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setTitle(initial?.title ?? "");
    setStatus(initial?.status ?? "NOT_STARTED");
    setDueDate(initial?.dueDate ?? "");
    setError(null);
  }, [initial, open]);

  if (!open) return null;

  const formatDateInput = (value: string) => {
    const digits = value.replace(/\D/g, "").slice(0, 4);
    if (digits.length <= 2) return digits;
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  };

  const isValidDate = (value: string) => {
    const match = /^(\d{2})\/(\d{2})$/.exec(value);
    if (!match) return false;
    const day = Number(match[1]);
    const month = Number(match[2]);
    if (month < 1 || month > 12) return false;
    if (day < 1 || day > 31) return false;
    return true;
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    if (dueDate && !isValidDate(dueDate)) {
      setError("Ingresá una fecha válida en formato DD/MM.");
      return;
    }
    setError(null);
    onSubmit({ title: trimmed, status, dueDate: dueDate || null });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-[0_16px_40px_rgba(15,23,42,0.12)]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-lg font-semibold text-foreground">
              {initial ? "Editar tarea" : "Nueva tarea"}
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
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Nombre de la tarea"
            className="w-full rounded-xl border border-border bg-white px-3 py-2 text-sm"
            required
          />
          <div>
            <label className="text-xs font-semibold text-muted">Fecha (DD/MM)</label>
            <input
              value={dueDate}
              onChange={(event) => setDueDate(formatDateInput(event.target.value))}
              placeholder="DD/MM"
              inputMode="numeric"
              maxLength={5}
              className="mt-2 w-full rounded-xl border border-border bg-white px-3 py-2 text-sm"
            />
          </div>
          {error && <p className="text-xs text-red-600">{error}</p>}
          <div>
            <label className="text-xs font-semibold text-muted">Estado</label>
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value as GoalStatus)}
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
            {initial ? "Guardar cambios" : "Agregar tarea"}
          </button>
        </form>
      </div>
    </div>
  );
};
