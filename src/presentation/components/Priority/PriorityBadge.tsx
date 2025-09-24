import React from 'react';
import type { TodoPriority } from '../../../shared/types/priority';
import { TODO_PRIORITIES } from '../../../shared/types/priority';

interface PriorityBadgeProps {
  priority: TodoPriority;
  size?: 'sm' | 'md';
  showLabel?: boolean;
}

export const PriorityBadge: React.FC<PriorityBadgeProps> = ({
  priority,
  size = 'md',
  showLabel = false
}) => {
  const config = TODO_PRIORITIES[priority];
  
  // Safety check - if config is undefined, use default medium priority
  if (!config) {
    console.warn(`Invalid priority value: ${priority}. Using default 'medium' priority.`);
    const fallbackConfig = TODO_PRIORITIES['medium'];
    
    const sizeClasses = {
      sm: 'px-2 py-0.5 text-xs',
      md: 'px-3 py-1 text-sm'
    };

    return (
      <span 
        className={`
          inline-flex items-center gap-1 rounded-md font-medium border
          ${fallbackConfig.bgColor} ${fallbackConfig.color} ${fallbackConfig.borderColor}
          ${sizeClasses[size]}
          transition-all duration-200
        `}
        title={`Priority: ${fallbackConfig.label} (fallback)`}
      >
        <span className="text-xs leading-none">{fallbackConfig.icon}</span>
        {showLabel && <span className="leading-none">{fallbackConfig.label}</span>}
      </span>
    );
  }
  
  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-3 py-1 text-sm'
  };

  return (
    <span 
      className={`
        inline-flex items-center gap-1 rounded-md font-medium border
        ${config.bgColor} ${config.color} ${config.borderColor}
        ${sizeClasses[size]}
        transition-all duration-200
      `}
      title={`Priority: ${config.label}`}
    >
      <span className="text-xs leading-none">{config.icon}</span>
      {showLabel && <span className="leading-none">{config.label}</span>}
    </span>
  );
};