import React, { useState } from 'react';
import type { TodoPriority } from '../../../shared/types/priority';
import { PrioritySelector } from '../Priority';

interface TodoInputProps {
  onAddTodo: (text: string, priority?: TodoPriority) => Promise<void>;
  disabled?: boolean;
  placeholder?: string;
}

export const TodoInput: React.FC<TodoInputProps> = ({
  onAddTodo,
  disabled = false,
  placeholder = "✨ Apa yang perlu dikerjakan hari ini?"
}) => {
  const [inputValue, setInputValue] = useState('');
  const [priority, setPriority] = useState<TodoPriority>('medium');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async () => {
    if (inputValue.trim() === '' || isLoading) return;

    try {
      setIsLoading(true);
      await onAddTodo(inputValue.trim(), priority);
      setInputValue('');
      setPriority('medium'); // Reset to default
    } catch (error) {
      // Error akan di-handle oleh parent component
      console.error('Error adding todo:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSubmit();
    }
  };

  return (
    <div className="space-y-4 mb-8">
      {/* Main Input Row */}
      <div className="relative">
        <input 
          type="text" 
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled || isLoading}
          className={`
            w-full px-6 py-4 pr-32 bg-white border-2 border-gray-200 rounded-xl 
            focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 
            transition-all duration-300 text-gray-800 placeholder-gray-400 text-base
            ${(disabled || isLoading) ? 'opacity-50 cursor-not-allowed' : 'shadow-sm hover:shadow-md'}
          `}
          placeholder={placeholder}
        />
        
        {/* Priority & Submit Controls */}
        <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex items-center gap-2">
          {/* Priority Selector */}
          <div className="flex items-center">
            <PrioritySelector
              value={priority}
              onChange={setPriority}
              disabled={disabled || isLoading}
              size="sm"
            />
          </div>
          
          {/* Submit Button */}
          <button
            onClick={handleSubmit}
            disabled={disabled || isLoading || inputValue.trim() === ''}
            className={`
              w-10 h-10 rounded-xl transition-all duration-200 flex items-center justify-center group
              ${inputValue.trim() !== '' && !disabled && !isLoading
                ? 'bg-blue-500 hover:bg-blue-600 text-white shadow-md hover:shadow-lg'
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
              }
            `}
            title="Tambah todo"
          >
            {isLoading ? (
              <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
            ) : (
              <svg 
                className={`w-5 h-5 transition-transform duration-200 ${
                  inputValue.trim() !== '' ? 'group-hover:scale-110' : ''
                }`} 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Help Text */}
      <div className="flex items-center justify-between text-sm text-gray-500">
        <span>Tekan Enter atau klik + untuk menambah</span>
        <span>Priority: {priority === 'high' ? 'Tinggi' : priority === 'medium' ? 'Sedang' : 'Rendah'}</span>
      </div>
    </div>
  );
};