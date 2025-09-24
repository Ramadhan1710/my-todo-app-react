import React from 'react';
import { useTodos } from '../../application/hooks/useTodos';
import { TodoInput } from '../components/TodoInput';
import { TodoList } from '../components/TodoList';
import { TodoFilterComponent } from '../components/TodoFilter';
import { LoadingSpinner, ErrorMessage, TodoStats } from '../components/shared';
import type { TodoPriority } from '../../shared/types/priority';

export const TodoPage: React.FC = () => {
  const {
    todos,
    loading,
    error,
    activeFilter,
    addTodo,
    toggleTodo,
    updateTodoText,
    updateTodoPriority,
    removeTodo,
    setFilter,
    stats,
    filterCounts,
    clearError,
    refreshTodos
  } = useTodos();

  const handleAddTodo = async (text: string, priority?: TodoPriority) => {
    await addTodo({ text, priority });
  };

  if (loading && todos.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <LoadingSpinner size="lg" />
          <p className="mt-4 text-gray-600">Memuat todos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
            Daftar Tugas Saya
          </h1>
          <p className="text-gray-600 text-lg">Tetap teratur dan produktif</p>
        </div>

        {/* Main Card */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-6 md:p-8">
          {/* Error Message */}
          {error && (
            <ErrorMessage
              message={error}
              onRetry={refreshTodos}
              onDismiss={clearError}
            />
          )}

          {/* Input Section */}
          <TodoInput
            onAddTodo={handleAddTodo}
            disabled={loading}
          />

          {/* Filter Section */}
          <TodoFilterComponent
            activeFilter={activeFilter}
            onFilterChange={setFilter}
            totalCount={filterCounts.total}
            activeCount={filterCounts.pending}
            completedCount={filterCounts.completed}
          />

          {/* Todo List */}
          <TodoList
            todos={todos}
            onToggle={toggleTodo}
            onDelete={removeTodo}
            onUpdate={updateTodoText}
            onUpdatePriority={updateTodoPriority}
            emptyMessage={
              activeFilter === 'active' 
                ? "🎉 Tidak ada tugas aktif! Semua tugas sudah selesai."
                : activeFilter === 'completed'
                ? "📋 Belum ada tugas yang diselesaikan."
                : "Belum ada tugas. Tambahkan satu di atas untuk memulai!"
            }
            emptyIcon={
              activeFilter === 'active' 
                ? "🎉" 
                : activeFilter === 'completed'
                ? "📋"
                : "📝"
            }
          />

          {/* Stats */}
          <TodoStats
            total={stats.total}
            completed={stats.completed}
            pending={stats.pending}
            showAutoSaveIndicator={true}
          />
        </div>
      </div>
    </div>
  );
};