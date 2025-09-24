import React from 'react';
import type { Todo } from '../../../domain/entities/Todo';
import type { TodoPriority } from '../../../shared/types/priority';
import { TodoItem } from '../TodoItem';

interface TodoListProps {
  todos: Todo[];
  onToggle: (id: string) => Promise<Todo | null>;
  onDelete: (id: string) => Promise<boolean>;
  onUpdate?: (id: string, text: string) => Promise<Todo | null>;
  onUpdatePriority?: (id: string, priority: TodoPriority) => Promise<Todo | null>;
  emptyMessage?: string;
  emptyIcon?: string;
}

export const TodoList: React.FC<TodoListProps> = ({
  todos,
  onToggle,
  onDelete,
  onUpdate,
  onUpdatePriority,
  emptyMessage = "Belum ada tugas. Tambahkan satu di atas untuk memulai!",
  emptyIcon = "📝"
}) => {
  if (todos.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">{emptyIcon}</div>
        <p className="text-gray-500 text-lg">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="relative">
      {/* Scroll Container */}
      <div className="max-h-96 overflow-y-auto pr-2 scroll-smooth scrollbar-thin">
        <div className="space-y-3">
          {todos.map((todo) => (
            <TodoItem
              key={todo.id}
              todo={todo}
              onToggle={onToggle}
              onDelete={onDelete}
              onUpdate={onUpdate}
              onUpdatePriority={onUpdatePriority}
            />
          ))}
        </div>
      </div>
      
      {/* Scroll Indicator - muncul ketika ada banyak todos */}
      {todos.length > 4 && (
        <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-white/80 to-transparent pointer-events-none rounded-b-xl" />
      )}
    </div>
  );
};