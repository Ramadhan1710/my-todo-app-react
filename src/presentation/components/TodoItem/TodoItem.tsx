import React, { useState } from 'react';
import type { Todo } from '../../../domain/entities/Todo';
import type { TodoPriority } from '../../../shared/types/priority';
import { PriorityBadge, PrioritySelector } from '../Priority';

interface TodoItemProps {
  todo: Todo;
  onToggle: (id: string) => Promise<Todo | null>;
  onDelete: (id: string) => Promise<boolean>;
  onUpdate?: (id: string, text: string) => Promise<Todo | null>;
  onUpdatePriority?: (id: string, priority: TodoPriority) => Promise<Todo | null>;
}

export const TodoItem: React.FC<TodoItemProps> = ({
  todo,
  onToggle,
  onDelete,
  onUpdate,
  onUpdatePriority
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(todo.text);
  const [isLoading, setIsLoading] = useState(false);

  const handleToggle = async () => {
    if (isLoading) return;
    
    try {
      setIsLoading(true);
      await onToggle(todo.id);
    } catch (error) {
      console.error('Error toggling todo:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    if (isLoading) return;
    
    try {
      setIsLoading(true);
      await onDelete(todo.id);
    } catch (error) {
      console.error('Error deleting todo:', error);
      setIsLoading(false); // Reset loading state on error since component won't unmount
    }
  };

  const handleSaveEdit = async () => {
    if (!onUpdate || editText.trim() === '' || editText.trim() === todo.text) {
      setIsEditing(false);
      setEditText(todo.text);
      return;
    }

    try {
      setIsLoading(true);
      await onUpdate(todo.id, editText.trim());
      setIsEditing(false);
    } catch (error) {
      console.error('Error updating todo:', error);
      setEditText(todo.text); // Reset to original text on error
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditText(todo.text);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSaveEdit();
    } else if (e.key === 'Escape') {
      handleCancelEdit();
    }
  };

  const handlePriorityChange = async (priority: TodoPriority) => {
    if (!onUpdatePriority || isLoading) return;

    try {
      setIsLoading(true);
      await onUpdatePriority(todo.id, priority);
    } catch (error) {
      console.error('Error updating priority:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={`
      group bg-white rounded-xl border transition-all duration-300 hover:shadow-md
      ${isLoading ? 'opacity-50' : ''}
      ${todo.completed 
        ? 'border-gray-200 bg-gray-50/50' 
        : 'border-gray-100 hover:border-blue-200'
      }
    `}>
      {/* Main Content Area */}
      <div className="p-4">
        <div className="flex items-start gap-4">
          {/* Checkbox */}
          <button
            onClick={handleToggle}
            disabled={isLoading || isEditing}
            className={`
              mt-0.5 w-5 h-5 rounded border-2 flex items-center justify-center 
              transition-all duration-200 flex-shrink-0
              ${todo.completed 
                ? 'bg-green-500 border-green-500 text-white shadow-sm' 
                : 'border-gray-300 hover:border-blue-400 hover:bg-blue-50'
              }
              ${isLoading || isEditing ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}
            `}
          >
            {todo.completed && (
              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            )}
          </button>

          {/* Content Area */}
          <div className="flex-1 min-w-0">
            {/* Todo Text */}
            <div className="mb-2">
              {isEditing ? (
                <input
                  type="text"
                  value={editText}
                  onChange={(e) => setEditText(e.target.value)}
                  onKeyDown={handleKeyDown}
                  onBlur={handleSaveEdit}
                  className="w-full px-3 py-2 border border-blue-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-800 text-base"
                  autoFocus
                  disabled={isLoading}
                />
              ) : (
                <p 
                  className={`
                    text-base leading-relaxed cursor-pointer transition-all duration-200
                    ${todo.completed 
                      ? 'line-through text-gray-500' 
                      : 'text-gray-800 group-hover:text-blue-700'
                    }
                  `}
                  onClick={() => onUpdate && !isLoading && setIsEditing(true)}
                  title={onUpdate ? "Klik untuk mengedit" : ""}
                >
                  {todo.text}
                </p>
              )}
            </div>

            {/* Meta Information Row */}
            <div className="flex items-center justify-between">
              {/* Left: Priority + Timestamp */}
              <div className="flex items-center gap-3">
                <PriorityBadge priority={todo.priority} size="sm" />
                <div className="text-xs text-gray-400">
                  {new Date(todo.createdAt).toLocaleDateString('id-ID', {
                    day: 'numeric',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                  {todo.updatedAt !== todo.createdAt && (
                    <span className="ml-1">•</span>
                  )}
                </div>
              </div>

              {/* Right: Actions */}
              <div className="flex items-center gap-1">
                {isEditing ? (
                  <>
                    <button
                      onClick={handleSaveEdit}
                      disabled={isLoading}
                      className="p-1.5 rounded-lg bg-green-50 text-green-600 hover:bg-green-100 transition-all duration-200 flex items-center justify-center"
                      title="Simpan"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </button>
                    <button
                      onClick={handleCancelEdit}
                      disabled={isLoading}
                      className="p-1.5 rounded-lg bg-gray-50 text-gray-600 hover:bg-gray-100 transition-all duration-200 flex items-center justify-center"
                      title="Batal"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </>
                ) : (
                  <>
                    {/* Priority Selector */}
                    {onUpdatePriority && (
                      <div className="opacity-0 group-hover:opacity-100 transition-all duration-200">
                        <PrioritySelector
                          value={todo.priority}
                          onChange={handlePriorityChange}
                          disabled={isLoading}
                          size="sm"
                        />
                      </div>
                    )}
                    
                    {/* Delete Button */}
                    <button 
                      onClick={handleDelete}
                      disabled={isLoading}
                      className={`
                        p-1.5 rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-500
                        transition-all duration-200 flex items-center justify-center
                        ${isLoading ? 'cursor-not-allowed opacity-50' : 'opacity-0 group-hover:opacity-100'}
                      `}
                      title="Hapus"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};