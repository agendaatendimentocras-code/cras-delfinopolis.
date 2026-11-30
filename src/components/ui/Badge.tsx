import React from 'react';
import { cn } from '../../lib/utils';

interface BadgeProps {
  variant?: 'success' | 'danger' | 'warning' | 'info' | 'gray' | 'primary' | 'default' | 'accent';
  children: React.ReactNode;
  className?: string;
}

export function Badge({ variant = 'gray', children, className }: BadgeProps) {
  const variantClasses: Record<string, string> = {
    success: 'badge badge-success',
    danger: 'badge badge-danger',
    warning: 'badge badge-warning',
    info: 'badge badge-info',
    gray: 'badge badge-gray',
    primary: 'badge badge-info',
    default: 'badge badge-gray',
    accent: 'badge badge-info',
  };

  return (
    <span className={cn(variantClasses[variant], className)}>
      {children}
    </span>
  );
}
