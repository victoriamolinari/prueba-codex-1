'use client';

import { useEffect, useMemo, useState } from 'react';
import { FilterBar } from '@/components/FilterBar';
import { GoalCard } from '@/components/GoalCard';
import { ProgressBar } from '@/components/ProgressBar';
import { GoalDTO } from '@/lib/domain';
import { MONTHS, QUARTERS } from '@/lib/types';

type FormData = {
  title: string;
  description: string;
  month: number;
  quarter: string;
};

const initialForm: FormData = { title: '', description: '', month: 1, quarter: 'Q1' };

export default function DashboardPage() {
  const [goals, setGoals] = useState<GoalDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({ month: '', quarter: '', status: '' });
  const [form, setForm] = useState<FormData>(initialForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showConfirm, setShowConfirm] = useState<string | null>(null);

  const query = useMemo(() => {
    const params = new URLSearchParams();
    if (filters.month) params.set('month', filters.month);
    if (filters.quarter) params.set('quarter', filters.quarter);
    if (filters.status) params.set('status', filters.status);
    return params.toString();
  }, [filters]);

  async function fetchGoals() {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`/api/goals${query ? `?${query}` : ''}`);
      if (!response.ok) throw new Error('Error al cargar metas');
      const data = (await response.json()) as GoalDTO[];
      setGoals(data);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchGoals();
  }, [query]);

  async function submitGoal(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.title.trim()) return setError('El título es obligatorio.');

    const method = editingId ? 'PUT' : 'POST';
    const endpoint = editingId ? `/api/goals/${editingId}` : '/api/goals';

    const response = await fetch(endpoint, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    });

    if (!response.ok) {
      const data = await response.json();
      return setError(data.error || 'No se pudo guardar la meta.');
    }

    setForm(initialForm);
    setEditingId(null);
    fetchGoals();
  }

  async function deleteGoal(id: string) {
    const response = await fetch(`/api/goals/${id}`, { method: 'DELETE' });
    if (!response.ok) return setError('No se pudo eliminar la meta.');
    setShowConfirm(null);
    fetchGoals();
  }

  const completedYear = goals.filter((goal) => goal.status === 'COMPLETED').length;
  const annualProgress = goals.length ? Math.round((completedYear / goals.length) * 100) : 0;

  const quarterProgress = QUARTERS.map((quarter) => {
    const list = goals.filter((goal) => goal.quarter === quarter);
    const completed = list.filter((goal) => goal.status === 'COMPLETED').length;
    return { quarter, value: list.length ? Math.round((completed / list.length) * 100) : 0 };
  });

  return (
    <main className="mx-auto max-w-6xl space-y-6 p-6">
      <header className="card p-6 space-y-2">
        <h1 className="text-3xl font-semibold">2026 Plan</h1>
        <p className="text-sm text-slate-500">Resumen anual: {annualProgress}% completado</p>
        <ProgressBar value={annualProgress} />
      </header>

      <FilterBar
        month={filters.month}
        quarter={filters.quarter}
        status={filters.status}
        onChange={(key, value) => setFilters((prev) => ({ ...prev, [key]: value }))}
        onClear={() => setFilters({ month: '', quarter: '', status: '' })}
      />

      <section className="grid gap-3 md:grid-cols-4">
        {quarterProgress.map((item) => (
          <div key={item.quarter} className="card p-4">
            <h2 className="text-sm font-medium">Progreso {item.quarter}</h2>
            <p className="my-1 text-xl font-semibold">{item.value}%</p>
            <ProgressBar value={item.value} />
          </div>
        ))}
      </section>

      <section className="card p-4">
        <h2 className="mb-3 font-medium">Progreso mensual</h2>
        <div className="grid gap-3 md:grid-cols-4">
          {MONTHS.map((month, idx) => {
            const list = goals.filter((goal) => goal.month === idx + 1);
            const completed = list.filter((goal) => goal.status === 'COMPLETED').length;
            const value = list.length ? Math.round((completed / list.length) * 100) : 0;
            return (
              <div key={month} className="rounded-xl border border-slate-100 p-3">
                <p className="text-xs text-slate-500">{month}</p>
                <p className="text-sm font-medium">{value}%</p>
                <ProgressBar value={value} />
              </div>
            );
          })}
        </div>
      </section>

      <section className="card p-5">
        <h2 className="mb-4 text-lg font-semibold">{editingId ? 'Editar meta' : 'Nueva meta'}</h2>
        <form onSubmit={submitGoal} className="grid gap-3 md:grid-cols-2">
          <input className="rounded-xl border border-slate-200 p-2" placeholder="Título" value={form.title} onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))} />
          <input className="rounded-xl border border-slate-200 p-2" placeholder="Descripción (opcional)" value={form.description} onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))} />
          <select className="rounded-xl border border-slate-200 p-2" value={form.month} onChange={(e) => setForm((prev) => ({ ...prev, month: Number(e.target.value) }))}>
            {MONTHS.map((month, i) => (<option key={month} value={i + 1}>{month}</option>))}
          </select>
          <select className="rounded-xl border border-slate-200 p-2" value={form.quarter} onChange={(e) => setForm((prev) => ({ ...prev, quarter: e.target.value }))}>
            {QUARTERS.map((quarter) => (<option key={quarter} value={quarter}>{quarter}</option>))}
          </select>
          <div className="md:col-span-2 flex gap-2">
            <button className="rounded-xl bg-slate-800 px-4 py-2 text-white">{editingId ? 'Actualizar' : 'Crear'}</button>
            {editingId && <button type="button" onClick={() => { setEditingId(null); setForm(initialForm); }} className="rounded-xl border border-slate-200 px-4 py-2">Cancelar</button>}
          </div>
        </form>
      </section>

      {error && <p className="rounded-xl bg-red-100 p-3 text-sm text-red-700">{error}</p>}
      {loading ? <p>Cargando metas...</p> : (
        <section className="grid gap-4 md:grid-cols-2">
          {goals.map((goal) => (
            <GoalCard
              key={goal.id}
              goal={goal}
              onEdit={(selectedGoal) => {
                setEditingId(selectedGoal.id);
                setForm({
                  title: selectedGoal.title,
                  description: selectedGoal.description ?? '',
                  month: selectedGoal.month,
                  quarter: selectedGoal.quarter
                });
              }}
              onDelete={(id) => setShowConfirm(id)}
            />
          ))}
        </section>
      )}

      {showConfirm && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/30 p-4">
          <div className="card w-full max-w-md p-5 space-y-3">
            <h3 className="text-lg font-semibold">Confirmar eliminación</h3>
            <p className="text-sm text-slate-600">Esta acción eliminará la meta y sus sub-metas.</p>
            <div className="flex justify-end gap-2">
              <button onClick={() => setShowConfirm(null)} className="rounded-xl border border-slate-200 px-4 py-2">Cancelar</button>
              <button onClick={() => deleteGoal(showConfirm)} className="rounded-xl bg-red-600 px-4 py-2 text-white">Eliminar</button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
