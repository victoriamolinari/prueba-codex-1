import { GOAL_STATUSES, GoalStatus } from '@/lib/domain';

export type GoalFilters = {
  month?: number;
  quarter?: string;
  status?: GoalStatus;
};

export const MONTHS = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre'
];

export const QUARTERS = ['Q1', 'Q2', 'Q3', 'Q4'] as const;

export const STATUSES: GoalStatus[] = [...GOAL_STATUSES];
