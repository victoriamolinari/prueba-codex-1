"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Goal, GoalStatus, SubGoal } from "@/lib/types";
import { ProgressBar } from "@/app/components/ProgressBar";
import { StatusBadge } from "@/app/components/StatusBadge";
import { SubGoalItem } from "@/app/components/SubGoalItem";
import { TaskModal } from "@/app/components/TaskModal";
import { ConfirmModal } from "@/app/components/ConfirmModal";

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
  id: string;
};

export const GoalDetail = ({ id }: Props) => {
  const [goal, setGoal] = useState<Goal | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<SubGoal | null>(null);
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<SubGoal | null>(null);

  const fetchGoal = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/goals/${id}`);
      if (!response.ok) throw new Error("No se pudo cargar la meta.");
      const data = (await response.json()) as Goal;
      setGoal(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchGoal();
  }, [id]);

  const progress = useMemo(() => {
    if (!goal) return 0;
    const total = goal.subGoals.length;
    const completed = goal.subGoals.filter(
      (sub) => sub.status === "COMPLETED"
    ).length;
    return total ? Math.round((completed / total) * 100) : 0;
  }, [goal]);

  const handleAddTask = async (payload: {
    title: string;
    status: GoalStatus;
    dueDate: string | null;
  }) => {
    if (!goal) return;
    setError(null);
    try {
      const response = await fetch("/api/subgoals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: payload.title,
          goalId: goal.id,
          status: payload.status,
          dueDate: payload.dueDate,
        }),
      });
      if (!response.ok) throw new Error("No se pudo crear la tarea.");
      setTaskModalOpen(false);
      await fetchGoal();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido.");
    }
  };

  const updateSubGoal = async (subGoalId: string, data: Partial<SubGoal>) => {
    setError(null);
    try {
      const response = await fetch(`/api/subgoals/${subGoalId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("No se pudo actualizar la sub-meta.");
      await fetchGoal();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido.");
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setError(null);
    try {
      const response = await fetch(`/api/subgoals/${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("No se pudo eliminar la sub-meta.");
      setDeleteTarget(null);
      await fetchGoal();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido.");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen px-6 py-10 text-sm text-muted">
        Cargando meta...
      </div>
    );
  }

  if (!goal) {
    return (
      <div className="min-h-screen px-6 py-10 text-sm text-muted">
        {error ?? "Meta no encontrada."}
      </div>
    );
  }

  return (
    <div className="min-h-screen px-6 py-10 md:px-12">
      <div className="mx-auto w-full max-w-[70%]">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/"
          className="rounded-full border border-border px-4 py-2 text-xs font-semibold text-foreground"
        >
          Volver
        </Link>
        <StatusBadge status={goal.status} />
      </div>

      <div className="mt-6 rounded-2xl border border-border bg-card p-8 shadow-[0_12px_32px_rgba(15,23,42,0.06)]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">
              {goal.title}
            </h1>
            <p className="mt-2 text-sm text-muted">
              {monthNames[goal.month - 1]} · {goal.quarter ?? "Sin quarter"}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted">Progreso total</p>
            <p className="text-3xl font-semibold text-foreground">
              {progress}%
            </p>
          </div>
        </div>

        {goal.description && (
          <p className="mt-4 text-sm text-muted">{goal.description}</p>
        )}

        <div className="mt-6">
          <ProgressBar value={progress} height="h-3" />
        </div>
      </div>

      <section className="mt-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-lg font-semibold text-foreground">Tareas</h2>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => {
                setEditingTask(null);
                setTaskModalOpen(true);
              }}
              className="rounded-full border border-border px-4 py-2 text-xs font-semibold text-foreground"
            >
              + Nueva tarea
            </button>
          </div>
        </div>
        {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
        <div className="mt-6 space-y-3">
          {goal.subGoals.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-white p-6 text-sm text-muted">
              Aún no hay tareas. Agrega la primera para avanzar.
            </div>
          ) : (
            goal.subGoals.map((subGoal) => (
              <SubGoalItem
                key={subGoal.id}
                subGoal={subGoal}
                onStatusChange={(status: GoalStatus) =>
                  updateSubGoal(subGoal.id, { status })
                }
                onEdit={() => {
                  setEditingTask(subGoal);
                  setTaskModalOpen(true);
                }}
                onDelete={() => setDeleteTarget(subGoal)}
              />
            ))
          )}
        </div>
      </section>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Eliminar tarea"
        description="Esta acción no se puede deshacer."
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
      <TaskModal
        open={taskModalOpen}
        initial={editingTask}
        onClose={() => {
          setTaskModalOpen(false);
          setEditingTask(null);
        }}
        onSubmit={(payload) => {
          if (editingTask) {
            void updateSubGoal(editingTask.id, payload);
            setTaskModalOpen(false);
          } else {
            void handleAddTask(payload);
          }
        }}
      />
      </div>
    </div>
  );
};
