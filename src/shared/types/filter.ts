/**
 * Filter types for todo application
 */

export type TodoFilter = 'all' | 'active' | 'completed';

export interface FilterOption {
  value: TodoFilter;
  label: string;
  count?: number;
}

export const TODO_FILTERS: Record<TodoFilter, string> = {
  all: 'Semua',
  active: 'Aktif',
  completed: 'Selesai'
};

export const DEFAULT_FILTER: TodoFilter = 'all';