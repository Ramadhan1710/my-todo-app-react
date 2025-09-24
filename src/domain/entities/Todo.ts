/**
 * Domain Entity: Todo
 * Represents the core business object for a todo item
 */

import type { TodoPriority } from '../../shared/types/priority';

export interface Todo {
  readonly id: string;
  readonly text: string;
  readonly completed: boolean;
  readonly priority: TodoPriority;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface CreateTodoData {
  text: string;
  priority?: TodoPriority;
}

export interface UpdateTodoData {
  text?: string;
  completed?: boolean;
  priority?: TodoPriority;
}

/**
 * Todo Factory - Creates new todo instances
 */
export class TodoFactory {
  static create(data: CreateTodoData): Todo {
    const now = new Date();
    return {
      id: `todo_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      text: data.text.trim(),
      completed: false,
      priority: data.priority || 'medium',
      createdAt: now,
      updatedAt: now,
    };
  }

  static update(todo: Todo, data: UpdateTodoData): Todo {
    return {
      ...todo,
      text: data.text !== undefined ? data.text.trim() : todo.text,
      completed: data.completed !== undefined ? data.completed : todo.completed,
      priority: data.priority !== undefined ? data.priority : todo.priority,
      updatedAt: new Date(),
    };
  }
}

/**
 * Domain Rules and Validations
 */
export class TodoValidator {
  static isValidText(text: string): boolean {
    return text.trim().length > 0 && text.trim().length <= 500;
  }

  static validateCreateData(data: CreateTodoData): void {
    if (!this.isValidText(data.text)) {
      throw new Error('Teks todo harus berisi 1-500 karakter');
    }
  }

  static validateUpdateData(data: UpdateTodoData): void {
    if (data.text !== undefined && !this.isValidText(data.text)) {
      throw new Error('Teks todo harus berisi 1-500 karakter');
    }
  }
}