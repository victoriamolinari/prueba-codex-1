"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Goal, GoalStatus, ProgressSummary, Quarter } from "@/lib/types";
import { FilterBar } from "./FilterBar";
import { GoalCard } from "./GoalCard";
import { ProgressBar } from "./ProgressBar";
import { ConfirmModal } from "./ConfirmModal";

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

const emptySummary: ProgressSummary = {
  annualPercent: 0,
  quarterPercents: { Q1: 0, Q2: 0, Q3: 0, Q4: 0 },
  monthPercents: Object.fromEntries(
    Array.from({ length: 12 }, (_, index) => [index + 1, 0])
  ) as Record<number, number>,
};

export const Dashboard = () => {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [summary, setSummary] = useState<ProgressSummary>(emptySummary);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<{
    month: number | null;
    quarter: Quarter | null;
    status: GoalStatus | null;
  }>({ month: null, quarter: null, status: null });

  const [formState, setFormState] = useState({
    title: "",
    description: "",
    month: "",
    quarter: "",
  });

  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Goal | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (filters.month) params.set("month", String(filters.month));
      if (filters.quarter) params.set("quarter", filters.quarter);
      if (filters.status) params.set("status", filters.status);

      const [goalsRes, summaryRes] = await Promise.all([
        fetch(`/api/goals?${params.toString()}`),
        fetch("/api/summary"),
      ]);

      if (!goalsRes.ok) throw new Error("No se pudieron cargar las metas.");
      if (!summaryRes.ok)
        throw new Error("No se pudo cargar el resumen anual.");

      const goalsData = (await goalsRes.json()) as Goal[];
      const summaryData = (await summaryRes.json()) as ProgressSummary;

      setGoals(goalsData);
      setSummary(summaryData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido.");
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    void fetchData();
  }, [fetchData]);

  const resetForm = () => {
    setFormState({ title: "", description: "", month: "", quarter: "" });
  };

  const handleSubmit = async () => {
    setError(null);
    const title = formState.title.trim();
    const month = Number(formState.month);
    if (!title || !Number.isInteger(month)) {
      setError("Título y mes son obligatorios.");
      return;
    }

    try {
      const response = await fetch("/api/goals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description: formState.description.trim() || null,
          month,
          quarter: formState.quarter || null,
        }),
      });

      if (!response.ok) throw new Error("No se pudo crear la meta.");
      resetForm();
      await fetchData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido.");
    }
  };

  const handleUpdate = async () => {
    if (!editingGoal) return;
    setError(null);
    const title = formState.title.trim();
    const month = Number(formState.month);

    if (!title || !Number.isInteger(month)) {
      setError("Título y mes son obligatorios.");
      return;
    }

    try {
      const response = await fetch(`/api/goals/${editingGoal.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description: formState.description.trim() || null,
          month,
          quarter: formState.quarter || null,
        }),
      });

      if (!response.ok) throw new Error("No se pudo actualizar la meta.");
      setEditingGoal(null);
      resetForm();
      await fetchData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido.");
    }
  };

  const handleDelete = async (goal: Goal) => {
    setDeleteTarget(goal);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      const response = await fetch(`/api/goals/${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("No se pudo eliminar la meta.");
      setDeleteTarget(null);
      await fetchData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido.");
    }
  };

  const handleEdit = (goal: Goal) => {
    setEditingGoal(goal);
    setFormState({
      title: goal.title,
      description: goal.description ?? "",
      month: String(goal.month),
      quarter: goal.quarter ?? "",
    });
  };

  const goalProgress = useMemo(() => {
    return new Map(
      goals.map((goal) => {
        const total = goal.subGoals.length;
        const completed = goal.subGoals.filter(
          (sub) => sub.status === "COMPLETED"
        ).length;
        const percent = total ? Math.round((completed / total) * 100) : 0;
        return [goal.id, percent];
      })
    );
  }, [goals]);

  return (
    <div className="min-h-screen px-6 py-10 md:px-12">
      <header className="flex flex-wrap items-center justify-between gap-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted">
            Planificación anual
          </p>
          <h1 className="mt-2 text-3xl font-semibold text-foreground">
            2026 Plan
          </h1>
        </div>
        <div className="rounded-2xl border border-border bg-card px-6 py-4 text-right shadow-[0_12px_32px_rgba(15,23,42,0.06)]">
          <p className="text-xs font-semibold text-muted">Resumen anual</p>
          <p className="mt-1 text-3xl font-semibold text-foreground">
            {summary.annualPercent}%
          </p>
          <p className="text-xs text-muted">Metas completadas</p>
        </div>
      </header>

      <section className="mt-10 grid gap-6 lg:grid-cols-[1.2fr_2fr]">
        <div className="rounded-2xl border border-border bg-card p-6 shadow-[0_8px_24px_rgba(15,23,42,0.05)]">
          <h2 className="text-lg font-semibold text-foreground">
            {editingGoal ? "Editar meta" : "Nueva meta"}
          </h2>
          <div className="mt-4 space-y-3">
            <input
              value={formState.title}
              onChange={(event) =>
                setFormState((prev) => ({ ...prev, title: event.target.value }))
              }
              placeholder="Título"
              className="w-full rounded-xl border border-border bg-white px-3 py-2 text-sm"
            />
            <textarea
              value={formState.description}
              onChange={(event) =>
                setFormState((prev) => ({
                  ...prev,
                  description: event.target.value,
                }))
              }
              placeholder="Descripción (opcional)"
              className="w-full rounded-xl border border-border bg-white px-3 py-2 text-sm"
              rows={3}
            />
            <div className="grid gap-3 md:grid-cols-2">
              <select
                value={formState.month}
                onChange={(event) =>
                  setFormState((prev) => ({ ...prev, month: event.target.value }))
                }
                className="rounded-xl border border-border bg-white px-3 py-2 text-sm"
              >
                <option value="">Mes</option>
                {monthNames.map((name, index) => (
                  <option key={name} value={index + 1}>
                    {name}
                  </option>
                ))}
              </select>
              <select
                value={formState.quarter}
                onChange={(event) =>
                  setFormState((prev) => ({
                    ...prev,
                    quarter: event.target.value,
                  }))
                }
                className="rounded-xl border border-border bg-white px-3 py-2 text-sm"
              >
                <option value="">Quarter (opcional)</option>
                <option value="Q1">Q1</option>
                <option value="Q2">Q2</option>
                <option value="Q3">Q3</option>
                <option value="Q4">Q4</option>
              </select>
            </div>
            {error && <p className="text-xs text-red-600">{error}</p>}
            <div className="flex flex-wrap gap-2">
              <button
                onClick={editingGoal ? handleUpdate : handleSubmit}
                className="rounded-full bg-foreground px-4 py-2 text-xs font-semibold text-white"
              >
                {editingGoal ? "Guardar cambios" : "Crear meta"}
              </button>
              {editingGoal && (
                <button
                  onClick={() => {
                    setEditingGoal(null);
                    resetForm();
                  }}
                  className="rounded-full border border-border px-4 py-2 text-xs font-semibold text-foreground"
                >
                  Cancelar
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <FilterBar
            month={filters.month}
            quarter={filters.quarter}
            status={filters.status}
            onChange={setFilters}
            onClear={() => setFilters({ month: null, quarter: null, status: null })}
          />

          <div className="grid gap-4 md:grid-cols-4">
            {(["Q1", "Q2", "Q3", "Q4"] as Quarter[]).map((quarter) => (
              <div
                key={quarter}
                className="rounded-2xl border border-border bg-card p-4 shadow-[0_8px_24px_rgba(15,23,42,0.04)]"
              >
                <p className="text-xs font-semibold text-muted">{quarter}</p>
                <p className="mt-2 text-2xl font-semibold text-foreground">
                  {summary.quarterPercents[quarter]}%
                </p>
                <ProgressBar value={summary.quarterPercents[quarter]} />
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-border bg-card p-6 shadow-[0_8px_24px_rgba(15,23,42,0.04)]">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-foreground">
                Progreso mensual
              </h2>
              <span className="text-xs text-muted">12 meses</span>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {monthNames.map((name, index) => {
                const monthIndex = index + 1;
                return (
                  <div
                    key={name}
                    className="rounded-xl border border-border bg-white p-3"
                  >
                    <div className="flex items-center justify-between text-xs text-muted">
                      <span>{name}</span>
                      <span>{summary.monthPercents[monthIndex]}%</span>
                    </div>
                    <div className="mt-2">
                      <ProgressBar value={summary.monthPercents[monthIndex]} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="mt-12">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-foreground">Metas</h2>
          {loading && <span className="text-xs text-muted">Cargando...</span>}
        </div>
        {error && !loading && (
          <p className="mt-2 text-sm text-red-600">{error}</p>
        )}
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          {goals.length === 0 && !loading ? (
            <div className="rounded-2xl border border-dashed border-border bg-white p-6 text-sm text-muted">
              No hay metas aún. Crea una nueva para empezar.
            </div>
          ) : (
            goals.map((goal) => (
              <GoalCard
                key={goal.id}
                goal={goal}
                progress={goalProgress.get(goal.id) ?? 0}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ))
          )}
        </div>
      </section>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Eliminar meta"
        description="Esta acción eliminará la meta y todas sus sub-metas."
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
};
