import type { Todo, UpdateTodoData } from '../../domain/entities/Todo';
import { TodoFactory } from '../../domain/entities/Todo';
import type { TodoRepository } from '../../domain/repositories/TodoRepository';
import type { StorageService } from '../storage/LocalStorageService';
import type { TodoPriority } from '../../shared/types/priority';

// Interface for migrating old todos that might not have priority field
interface LegacyTodo {
  id: string;
  text: string;
  completed: boolean;
  priority?: TodoPriority;
  createdAt: string | Date;
  updatedAt: string | Date;
}

/**
 * Todo Repository Implementation - Infrastructure Layer
 * Implements the domain repository interface using localStorage
 */
export class TodoRepositoryImpl implements TodoRepository {
  private readonly STORAGE_KEY = 'my-todo-app-todos';

  private storageService: StorageService<Todo[]>;

  constructor(storageService: StorageService<Todo[]>) {
    this.storageService = storageService;
  }

  async findAll(): Promise<Todo[]> {
    const todos = await this.storageService.get(this.STORAGE_KEY);
    const rawTodos = (todos || []) as LegacyTodo[];
    
    // Migrate old todos that don't have priority field
    const migratedTodos = rawTodos.map((todo: LegacyTodo): Todo => ({
      ...todo,
      priority: todo.priority || 'medium', // Default to medium if priority is missing
      createdAt: new Date(todo.createdAt),
      updatedAt: new Date(todo.updatedAt)
    }));
    
    return migratedTodos;
  }

  async findById(id: string): Promise<Todo | null> {
    const todos = await this.findAll();
    return todos.find(todo => todo.id === id) || null;
  }

  async save(todo: Todo): Promise<void> {
    const todos = await this.findAll();
    const updatedTodos = [...todos, todo];
    await this.storageService.set(this.STORAGE_KEY, updatedTodos);
  }

  async update(id: string, data: UpdateTodoData): Promise<Todo | null> {
    const todos = await this.findAll();
    const todoIndex = todos.findIndex(todo => todo.id === id);
    
    if (todoIndex === -1) {
      return null;
    }

    const updatedTodo = TodoFactory.update(todos[todoIndex], data);
    const updatedTodos = [...todos];
    updatedTodos[todoIndex] = updatedTodo;
    
    await this.storageService.set(this.STORAGE_KEY, updatedTodos);
    return updatedTodo;
  }

  async delete(id: string): Promise<boolean> {
    const todos = await this.findAll();
    const initialLength = todos.length;
    const filteredTodos = todos.filter(todo => todo.id !== id);
    
    if (filteredTodos.length === initialLength) {
      return false; // Todo not found
    }

    await this.storageService.set(this.STORAGE_KEY, filteredTodos);
    return true;
  }

  async findByStatus(completed: boolean): Promise<Todo[]> {
    const todos = await this.findAll();
    return todos.filter(todo => todo.completed === completed);
  }

  async countByStatus(): Promise<{ total: number; completed: number; pending: number }> {
    const todos = await this.findAll();
    const completed = todos.filter(todo => todo.completed).length;
    const total = todos.length;
    const pending = total - completed;

    return { total, completed, pending };
  }
}