/**
 * Priority types untuk todo application
 */

export type TodoPriority = 'high' | 'medium' | 'low';

export interface PriorityConfig {
  value: TodoPriority;
  label: string;
  color: string;
  bgColor: string;
  borderColor: string;
  icon: string;
  order: number;
}

export const TODO_PRIORITIES: Record<TodoPriority, PriorityConfig> = {
  high: {
    value: 'high',
    label: 'Tinggi',
    color: 'text-red-600',
    bgColor: 'bg-red-50',
    borderColor: 'border-red-200',
    icon: '🔴',
    order: 1
  },
  medium: {
    value: 'medium',
    label: 'Sedang',
    color: 'text-yellow-600',
    bgColor: 'bg-yellow-50',
    borderColor: 'border-yellow-200',
    icon: '🟡',
    order: 2
  },
  low: {
    value: 'low',
    label: 'Rendah',
    color: 'text-green-600',
    bgColor: 'bg-green-50',
    borderColor: 'border-green-200',
    icon: '🟢',
    order: 3
  }
};

export const DEFAULT_PRIORITY: TodoPriority = 'medium';

export const PRIORITY_ORDER = ['high', 'medium', 'low'] as const;