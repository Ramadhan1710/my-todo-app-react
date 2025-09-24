import { useState, useEffect, useMemo } from 'react';
import type { Todo, CreateTodoData } from '../../domain/entities/Todo';
import { TodoUseCases } from '../../domain/usecases/TodoUseCases';
import { TodoRepositoryImpl } from '../../infrastructure/repositories/TodoRepositoryImpl';
import { LocalStorageService } from '../../infrastructure/storage/LocalStorageService';
import type { TodoFilter, TodoPriority } from '../../shared/types';

/**
 * Custom Hook for Todo Management
 * Application Layer - Orchestrates use cases and manages UI state
 */
export const useTodos = () => {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<TodoFilter>('all');

  // Memoize dependencies to prevent unnecessary re-initialization
  const todoUseCases = useMemo(() => {
    const storageService = new LocalStorageService<Todo[]>();
    const todoRepository = new TodoRepositoryImpl(storageService);
    return new TodoUseCases(todoRepository);
  }, []);

  // Load todos on mount
  useEffect(() => {
    const loadTodos = async () => {
      try {
        setLoading(true);
        setError(null);
        const loadedTodos = await todoUseCases.getAllTodos();
        setTodos(loadedTodos);
      } catch (err) {
        setError('Gagal memuat todos');
        console.error('Error loading todos:', err);
      } finally {
        setLoading(false);
      }
    };

    loadTodos();
  }, [todoUseCases]);

  const refreshTodos = async () => {
    try {
      setLoading(true);
      setError(null);
      const loadedTodos = await todoUseCases.getAllTodos();
      setTodos(loadedTodos);
    } catch (err) {
      setError('Gagal memuat todos');
      console.error('Error loading todos:', err);
    } finally {
      setLoading(false);
    }
  };

  const addTodo = async (data: CreateTodoData) => {
    try {
      setError(null);
      const newTodo = await todoUseCases.createTodo(data);
      setTodos(prevTodos => [...prevTodos, newTodo]);
      return newTodo;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Gagal menambah todo';
      setError(errorMessage);
      throw err;
    }
  };

  const toggleTodo = async (id: string) => {
    try {
      setError(null);
      const updatedTodo = await todoUseCases.toggleTodo(id);
      if (updatedTodo) {
        setTodos(prevTodos => 
          prevTodos.map(todo => 
            todo.id === id ? updatedTodo : todo
          )
        );
      }
      return updatedTodo;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Gagal mengubah status todo';
      setError(errorMessage);
      throw err;
    }
  };

  const updateTodoText = async (id: string, text: string) => {
    try {
      setError(null);
      const updatedTodo = await todoUseCases.updateTodoText(id, text);
      if (updatedTodo) {
        setTodos(prevTodos => 
          prevTodos.map(todo => 
            todo.id === id ? updatedTodo : todo
          )
        );
      }
      return updatedTodo;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Gagal mengubah teks todo';
      setError(errorMessage);
      throw err;
    }
  };

  const updateTodoPriority = async (id: string, priority: TodoPriority) => {
    try {
      setError(null);
      const updatedTodo = await todoUseCases.updateTodoPriority(id, priority);
      if (updatedTodo) {
        setTodos(prevTodos => 
          prevTodos.map(todo => 
            todo.id === id ? updatedTodo : todo
          )
        );
      }
      return updatedTodo;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Gagal mengubah priority todo';
      setError(errorMessage);
      throw err;
    }
  };

  const removeTodo = async (id: string) => {
    try {
      setError(null);
      const success = await todoUseCases.deleteTodo(id);
      if (success) {
        setTodos(prevTodos => prevTodos.filter(todo => todo.id !== id));
      }
      return success;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Gagal menghapus todo';
      setError(errorMessage);
      throw err;
    }
  };

  const getTodoStats = () => {
    const total = todos.length;
    const completed = todos.filter(todo => todo.completed).length;
    const pending = total - completed;
    return { total, completed, pending };
  };

  const getFilterCounts = () => {
    const total = todos.length;
    const completed = todos.filter(todo => todo.completed).length;
    const pending = total - completed;
    return { total, completed, pending };
  };

  // Filtered and sorted todos based on active filter
  const filteredTodos = useMemo(() => {
    let filtered: Todo[];
    switch (activeFilter) {
      case 'active':
        filtered = todos.filter(todo => !todo.completed);
        break;
      case 'completed':
        filtered = todos.filter(todo => todo.completed);
        break;
      default:
        filtered = todos;
    }

    // Sort by priority then by creation date
    return filtered.sort((a, b) => {
      const priorityOrder = { 'high': 1, 'medium': 2, 'low': 3 };
      const priorityDiff = priorityOrder[a.priority] - priorityOrder[b.priority];
      
      if (priorityDiff !== 0) return priorityDiff;
      
      // Same priority, sort by creation date (newest first)
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [todos, activeFilter]);

  const clearError = () => setError(null);

  return {
    // State
    todos: filteredTodos,
    allTodos: todos,
    loading,
    error,
    activeFilter,
    
    // Actions
    addTodo,
    toggleTodo,
    updateTodoText,
    updateTodoPriority,
    removeTodo,
    setFilter: setActiveFilter,
    
    // Computed
    stats: getTodoStats(),
    filterCounts: getFilterCounts(),
    
    // Utilities
    clearError,
    refreshTodos,
  };
};