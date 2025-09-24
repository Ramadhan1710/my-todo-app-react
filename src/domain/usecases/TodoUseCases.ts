import type { Todo, CreateTodoData } from '../entities/Todo';
import { TodoFactory, TodoValidator } from '../entities/Todo';
import type { TodoRepository } from '../repositories/TodoRepository';
import type { TodoPriority } from '../../shared/types/priority';

/**
 * Use Cases - Business Logic Layer
 * Contains all the application business rules and orchestrates data flow
 */
export class TodoUseCases {
  private todoRepository: TodoRepository;

  constructor(todoRepository: TodoRepository) {
    this.todoRepository = todoRepository;
  }

  /**
   * Get all todos
   */
  async getAllTodos(): Promise<Todo[]> {
    return await this.todoRepository.findAll();
  }

  /**
   * Create a new todo
   */
  async createTodo(data: CreateTodoData): Promise<Todo> {
    // Validate input
    TodoValidator.validateCreateData(data);
    
    // Create new todo entity
    const todo = TodoFactory.create(data);
    
    // Save to repository
    await this.todoRepository.save(todo);
    
    return todo;
  }

  /**
   * Toggle todo completion status
   */
  async toggleTodo(id: string): Promise<Todo | null> {
    const todo = await this.todoRepository.findById(id);
    if (!todo) {
      throw new Error('Todo tidak ditemukan');
    }

    const updatedTodo = TodoFactory.update(todo, { 
      completed: !todo.completed 
    });

    return await this.todoRepository.update(id, { 
      completed: updatedTodo.completed 
    });
  }

  /**
   * Update todo text
   */
  async updateTodoText(id: string, text: string): Promise<Todo | null> {
    // Validate input
    TodoValidator.validateUpdateData({ text });
    
    const todo = await this.todoRepository.findById(id);
    if (!todo) {
      throw new Error('Todo tidak ditemukan');
    }

    return await this.todoRepository.update(id, { text });
  }

  /**
   * Delete a todo
   */
  async deleteTodo(id: string): Promise<boolean> {
    const exists = await this.todoRepository.findById(id);
    if (!exists) {
      throw new Error('Todo tidak ditemukan');
    }

    return await this.todoRepository.delete(id);
  }

  /**
   * Get todos by status
   */
  async getTodosByStatus(completed: boolean): Promise<Todo[]> {
    return await this.todoRepository.findByStatus(completed);
  }

  /**
   * Get todo statistics
   */
  async getTodoStats(): Promise<{ total: number; completed: number; pending: number }> {
    return await this.todoRepository.countByStatus();
  }

  /**
   * Get pending todos
   */
  async getPendingTodos(): Promise<Todo[]> {
    return await this.getTodosByStatus(false);
  }

  /**
   * Get completed todos
   */
  async getCompletedTodos(): Promise<Todo[]> {
    return await this.getTodosByStatus(true);
  }

  /**
   * Filter todos by multiple criteria
   */
  async getFilteredTodos(filter: 'all' | 'active' | 'completed'): Promise<Todo[]> {
    switch (filter) {
      case 'active':
        return await this.getPendingTodos();
      case 'completed':
        return await this.getCompletedTodos();
      default:
        return await this.getAllTodos();
    }
  }

  /**
   * Update todo priority
   */
  async updateTodoPriority(id: string, priority: TodoPriority): Promise<Todo | null> {
    const todo = await this.todoRepository.findById(id);
    if (!todo) {
      throw new Error('Todo tidak ditemukan');
    }

    return await this.todoRepository.update(id, { priority });
  }

  /**
   * Get todos sorted by priority
   */
  async getTodosSortedByPriority(): Promise<Todo[]> {
    const todos = await this.getAllTodos();
    const priorityOrder = { 'high': 1, 'medium': 2, 'low': 3 };
    
    return todos.sort((a, b) => {
      // First sort by priority
      const priorityDiff = priorityOrder[a.priority] - priorityOrder[b.priority];
      if (priorityDiff !== 0) return priorityDiff;
      
      // Then sort by creation date (newest first)
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }

  /**
   * Get todos by priority level
   */
  async getTodosByPriority(priority: TodoPriority): Promise<Todo[]> {
    const todos = await this.getAllTodos();
    return todos.filter(todo => todo.priority === priority);
  }
}