"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Goal, GoalStatus, ProgressSummary, Quarter } from "@/lib/types";
import { FilterBar } from "./FilterBar";
import { GoalCard } from "./GoalCard";
import { ProgressBar } from "./ProgressBar";
import { ConfirmModal } from "./ConfirmModal";
import { GoalModal } from "./GoalModal";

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
  const router = useRouter();
  const [filters, setFilters] = useState<{
    month: number | null;
    quarter: Quarter | null;
    status: GoalStatus | null;
  }>({ month: null, quarter: null, status: null });

  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Goal | null>(null);
  const [showGoalModal, setShowGoalModal] = useState(false);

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

  const handleSubmit = async (payload: {
    title: string;
    dueDate: string;
    month: number;
    quarter: Quarter;
    status: GoalStatus;
    statusManual: boolean;
  }) => {
    setError(null);
    try {
      const response = await fetch("/api/goals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: payload.title,
          dueDate: payload.dueDate,
          month: payload.month,
          quarter: payload.quarter,
          status: payload.status,
          statusManual: payload.statusManual,
        }),
      });

      if (!response.ok) throw new Error("No se pudo crear la meta.");
      setShowGoalModal(false);
      await fetchData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido.");
    }
  };

  const handleUpdate = async (payload: {
    title: string;
    dueDate: string;
    month: number;
    quarter: Quarter;
    status: GoalStatus;
    statusManual: boolean;
  }) => {
    if (!editingGoal) return;
    setError(null);

    try {
      const response = await fetch(`/api/goals/${editingGoal.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: payload.title,
          dueDate: payload.dueDate,
          month: payload.month,
          quarter: payload.quarter,
          status: payload.status,
          statusManual: payload.statusManual,
        }),
      });

      if (!response.ok) throw new Error("No se pudo actualizar la meta.");
      setEditingGoal(null);
      setShowGoalModal(false);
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
    setShowGoalModal(true);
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

      <section className="mt-10 space-y-6">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {([
            { quarter: "Q1", months: [1, 2, 3] },
            { quarter: "Q2", months: [4, 5, 6] },
            { quarter: "Q3", months: [7, 8, 9] },
            { quarter: "Q4", months: [10, 11, 12] },
          ] as Array<{ quarter: Quarter; months: number[] }>).map((item) => (
            <div
              key={item.quarter}
              className="rounded-2xl border border-border bg-card p-4 shadow-[0_8px_24px_rgba(15,23,42,0.04)]"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-muted">{item.quarter}</p>
                <p className="text-sm font-semibold text-foreground">
                  {summary.quarterPercents[item.quarter]}%
                </p>
              </div>
              <div className="mt-2">
                <ProgressBar value={summary.quarterPercents[item.quarter]} />
              </div>
              <div className="mt-4 grid gap-2">
                {item.months.map((month) => (
                  <div
                    key={month}
                    className="rounded-xl border border-border bg-white p-2"
                  >
                    <div className="flex items-center justify-between text-xs text-muted">
                      <span>{monthNames[month - 1]}</span>
                      <span>{summary.monthPercents[month]}%</span>
                    </div>
                    <div className="mt-2">
                      <ProgressBar value={summary.monthPercents[month]} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-12">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-foreground">Metas</h2>
          {loading && <span className="text-xs text-muted">Cargando...</span>}
        </div>
        <div className="mt-4">
          <FilterBar
            month={filters.month}
            quarter={filters.quarter}
            status={filters.status}
            onChange={setFilters}
            onClear={() => setFilters({ month: null, quarter: null, status: null })}
          />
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
                onOpen={(target) => {
                  router.push(`/goals/${target.id}`);
                }}
              />
            ))
          )}
        </div>
        <div className="mt-8">
          <button
            onClick={() => {
              setEditingGoal(null);
              setShowGoalModal(true);
            }}
            className="rounded-full border border-border px-5 py-2 text-xs font-semibold text-foreground"
          >
            + Nueva meta
          </button>
        </div>
      </section>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Eliminar meta"
        description="Esta acción eliminará la meta y todas sus sub-metas."
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />

      <GoalModal
        open={showGoalModal}
        initial={editingGoal}
        onClose={() => {
          setShowGoalModal(false);
          setEditingGoal(null);
        }}
        onSubmit={(payload) => {
          if (editingGoal) {
            void handleUpdate(payload);
          } else {
            void handleSubmit(payload);
          }
        }}
        onToggleTask={async (taskId, status) => {
          try {
            await fetch(`/api/subgoals/${taskId}`, {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ status }),
            });
            await fetchData();
          } catch (err) {
            setError("No se pudo actualizar la sub-meta.");
          }
        }}
        onAddTask={async (title) => {
          if (!editingGoal) return;
          try {
            await fetch("/api/subgoals", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ title, goalId: editingGoal.id }),
            });
            await fetchData();
          } catch (err) {
            setError("No se pudo crear la sub-meta.");
          }
        }}
      />
    </div>
  );
};
