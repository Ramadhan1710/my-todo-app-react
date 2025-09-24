import React from 'react';
import type { TodoFilter } from '../../../shared/types';

interface FilterOption {
  value: TodoFilter;
  label: string;
  count: number;
}

interface TodoFilterProps {
  activeFilter: TodoFilter;
  onFilterChange: (filter: TodoFilter) => void;
  totalCount: number;
  activeCount: number;
  completedCount: number;
}

export const TodoFilterComponent: React.FC<TodoFilterProps> = ({
  activeFilter,
  onFilterChange,
  totalCount,
  activeCount,
  completedCount
}) => {
  const filterOptions: FilterOption[] = [
    { value: 'all', label: 'Semua', count: totalCount },
    { value: 'active', label: 'Aktif', count: activeCount },
    { value: 'completed', label: 'Selesai', count: completedCount }
  ];

  return (
    <div className="mb-6">
      <div className="flex flex-wrap gap-2 justify-center">
        {filterOptions.map((option) => (
          <button
            key={option.value}
            onClick={() => onFilterChange(option.value)}
            className={`
              px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center space-x-2
              ${activeFilter === option.value
                ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/25'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200 hover:text-gray-800'
              }
            `}
          >
            <span>{option.label}</span>
            <span 
              className={`
                px-2 py-0.5 rounded-full text-xs font-semibold
                ${activeFilter === option.value
                  ? 'bg-white/20 text-white'
                  : 'bg-gray-200 text-gray-600'
                }
              `}
            >
              {option.count}
            </span>
          </button>
        ))}
      </div>
      
      {/* Progress indicator */}
      {totalCount > 0 && (
        <div className="mt-4 text-center">
          <div className="inline-flex items-center space-x-2 text-sm text-gray-500">
            <div 
              className="w-24 h-1 bg-gray-200 rounded-full overflow-hidden"
            >
              <div 
                className="h-full bg-gradient-to-r from-green-400 to-green-500 transition-all duration-300"
                style={{ width: `${totalCount > 0 ? (completedCount / totalCount) * 100 : 0}%` }}
              />
            </div>
            <span>
              {totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0}% selesai
            </span>
          </div>
        </div>
      )}
    </div>
  );
};