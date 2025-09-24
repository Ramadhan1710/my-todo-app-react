import React from 'react';

interface TodoStatsProps {
  total: number;
  completed: number;
  pending: number;
  showAutoSaveIndicator?: boolean;
}

export const TodoStats: React.FC<TodoStatsProps> = ({
  total,
  completed,
  pending,
  showAutoSaveIndicator = false
}) => {
  if (total === 0) return null;

  return (
    <div className="mt-8 pt-6 border-t border-gray-100">
      <div className="flex justify-between items-center text-sm text-gray-600 mb-3">
        <div className="flex items-center space-x-4">
          <span className="flex items-center">
            <span className="w-2 h-2 bg-orange-400 rounded-full mr-2"></span>
            {pending} tugas tersisa
          </span>
          <span className="flex items-center">
            <span className="w-2 h-2 bg-green-400 rounded-full mr-2"></span>
            {completed} selesai
          </span>
        </div>
        <span className="text-xs text-gray-400">
          Total: {total}
        </span>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-gray-200 rounded-full h-2 mb-3">
        <div 
          className="bg-gradient-to-r from-green-400 to-green-500 h-2 rounded-full transition-all duration-300"
          style={{ width: `${total > 0 ? (completed / total) * 100 : 0}%` }}
        />
      </div>

      {showAutoSaveIndicator && (
        <div className="text-center">
          <span className="inline-flex items-center text-xs text-gray-500 bg-gray-50 px-3 py-1 rounded-full">
            <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            Data tersimpan otomatis
          </span>
        </div>
      )}
    </div>
  );
};