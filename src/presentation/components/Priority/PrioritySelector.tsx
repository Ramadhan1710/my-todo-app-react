import React, { useState } from 'react';
import type { TodoPriority } from '../../../shared/types/priority';
import { TODO_PRIORITIES, PRIORITY_ORDER } from '../../../shared/types/priority';

interface PrioritySelectorProps {
  value: TodoPriority;
  onChange: (priority: TodoPriority) => void;
  disabled?: boolean;
  size?: 'sm' | 'md';
}

export const PrioritySelector: React.FC<PrioritySelectorProps> = ({
  value,
  onChange,
  disabled = false,
  size = 'md'
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const selectedConfig = TODO_PRIORITIES[value];
  
  const sizeClasses = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-2 text-sm'
  };

  const iconSizeClasses = {
    sm: 'w-3 h-3',
    md: 'w-4 h-4'
  };

  const handleSelect = (priority: TodoPriority) => {
    onChange(priority);
    setIsOpen(false);
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        className={`
          inline-flex items-center gap-1.5 rounded-md border border-transparent
          ${selectedConfig.bgColor} ${selectedConfig.color}
          ${sizeClasses[size]}
          ${disabled 
            ? 'opacity-50 cursor-not-allowed' 
            : 'hover:shadow-sm cursor-pointer hover:border-gray-200'
          }
          transition-all duration-200 font-medium
        `}
        title={`Priority: ${selectedConfig.label}`}
      >
        <span className="text-xs">{selectedConfig.icon}</span>
        {size === 'md' && <span>{selectedConfig.label}</span>}
        <svg 
          className={`${iconSizeClasses[size]} transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} 
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && !disabled && (
        <>
          {/* Overlay */}
          <div 
            className="fixed inset-0 z-10" 
            onClick={() => setIsOpen(false)}
          />
          
          {/* Dropdown */}
          <div className="absolute top-full mt-1 right-0 bg-white border border-gray-200 rounded-lg shadow-lg z-20 py-1 min-w-max">
            {PRIORITY_ORDER.map((priority) => {
              const config = TODO_PRIORITIES[priority];
              const isSelected = priority === value;
              
              return (
                <button
                  key={priority}
                  onClick={() => handleSelect(priority)}
                  className={`
                    w-full text-left px-3 py-2 text-sm transition-colors duration-150
                    flex items-center gap-2
                    ${isSelected 
                      ? `${config.bgColor} ${config.color}` 
                      : 'text-gray-700 hover:bg-gray-50'
                    }
                  `}
                >
                  <span className="text-xs">{config.icon}</span>
                  <span className="font-medium">{config.label}</span>
                  {isSelected && (
                    <svg className="w-3 h-3 ml-auto" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  )}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};