'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ProgressBar } from '@/components/ProgressBar';
import { StatusBadge } from '@/components/StatusBadge';
import { SubGoalItem } from '@/components/SubGoalItem';
import { GoalDTO, GoalStatus } from '@/lib/domain';
import { getGoalProgress } from '@/lib/helpers';

export default function GoalDetailPage() {
  const params = useParams<{ id: string }>();
  const goalId = params.id;

  const [goal, setGoal] = useState<GoalDTO | null>(null);
  const [newSubGoal, setNewSubGoal] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  async function loadGoal() {
    if (!goalId) return;
    setLoading(true);
    const response = await fetch(`/api/goals/${goalId}`);
    if (!response.ok) {
      setError('No se pudo cargar la meta.');
      setLoading(false);
      return;
    }
    const data = (await response.json()) as GoalDTO;
    setGoal(data);
    setLoading(false);
  }

  useEffect(() => {
    loadGoal();
  }, [goalId]);

  async function addSubGoal() {
    if (!goalId || !newSubGoal.trim()) return;
    const response = await fetch(`/api/goals/${goalId}/subgoals`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: newSubGoal })
    });

    if (!response.ok) {
      const data = await response.json();
      return setError(data.error || 'No se pudo crear sub-meta.');
    }

    setNewSubGoal('');
    loadGoal();
  }

  async function updateSubGoal(id: string, data: { title?: string; status?: GoalStatus }) {
    const response = await fetch(`/api/subgoals/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });

    if (!response.ok) return setError('No se pudo actualizar sub-meta.');
    loadGoal();
  }

  async function deleteSubGoal(id: string) {
    if (!confirm('¿Eliminar sub-meta?')) return;
    const response = await fetch(`/api/subgoals/${id}`, { method: 'DELETE' });
    if (!response.ok) return setError('No se pudo eliminar sub-meta.');
    loadGoal();
  }

  if (loading) return <main className="p-6">Cargando detalle...</main>;
  if (!goal) return <main className="p-6">Meta no encontrada.</main>;

  const completed = goal.subGoals.filter((subGoal) => subGoal.status === 'COMPLETED').length;
  const progress = getGoalProgress(completed, goal.subGoals.length);

  return (
    <main className="mx-auto max-w-4xl p-6 space-y-6">
      <Link href="/" className="text-sm text-slate-500">← Volver al dashboard</Link>
      <section className="card p-6 space-y-3">
        <h1 className="text-2xl font-semibold">{goal.title}</h1>
        {goal.description && <p className="text-slate-600">{goal.description}</p>}
        <StatusBadge status={goal.status} />
        <p className="text-sm">Progreso: {progress}%</p>
        <ProgressBar value={progress} />
      </section>

      <section className="card p-6 space-y-4">
        <h2 className="text-lg font-semibold">Sub-metas</h2>
        <div className="flex gap-2">
          <input
            className="flex-1 rounded-xl border border-slate-200 p-2"
            placeholder="Nueva sub-meta"
            value={newSubGoal}
            onChange={(e) => setNewSubGoal(e.target.value)}
          />
          <button onClick={addSubGoal} className="rounded-xl bg-slate-800 px-4 py-2 text-white">Agregar</button>
        </div>

        <div className="space-y-2">
          {goal.subGoals.map((subGoal) => (
            <SubGoalItem key={subGoal.id} subGoal={subGoal} onUpdate={updateSubGoal} onDelete={deleteSubGoal} />
          ))}
          {goal.subGoals.length === 0 && <p className="text-sm text-slate-500">Aún no hay sub-metas.</p>}
        </div>
      </section>

      {error && <p className="rounded-xl bg-red-100 p-3 text-sm text-red-700">{error}</p>}
    </main>
  );
}
