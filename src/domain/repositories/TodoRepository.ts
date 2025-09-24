import type { Todo, UpdateTodoData } from '../entities/Todo';

/**
 * Repository Interface - Domain Layer
 * Defines the contract for todo data access without implementation details
 */
export interface TodoRepository {
  /**
   * Retrieve all todos
   */
  findAll(): Promise<Todo[]>;

  /**
   * Find a todo by its ID
   */
  findById(id: string): Promise<Todo | null>;

  /**
   * Save a new todo
   */
  save(todo: Todo): Promise<void>;

  /**
   * Update an existing todo
   */
  update(id: string, data: UpdateTodoData): Promise<Todo | null>;

  /**
   * Delete a todo
   */
  delete(id: string): Promise<boolean>;

  /**
   * Get todos by completion status
   */
  findByStatus(completed: boolean): Promise<Todo[]>;

  /**
   * Count todos by status
   */
  countByStatus(): Promise<{ total: number; completed: number; pending: number }>;
}