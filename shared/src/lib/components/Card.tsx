import React from 'react';
import { clsx } from 'clsx';

export interface CardProps {
  children: React.ReactNode;
  variant?: 'default' | 'elevated' | 'outlined' | 'filled';
  padding?: 'sm' | 'md' | 'lg';
  className?: string;
  onClick?: () => void;
}

export const Card: React.FC<CardProps> = ({
  children,
  variant = 'default',
  padding = 'md',
  className,
  onClick,
}) => {
  const baseStyles = clsx(
    'bg-background-primary border border-neutral-200 rounded-xl',
    'transition-all duration-300'
  );

  const variants = {
    default: 'shadow-sm hover:shadow-md',
    elevated: 'shadow-lg hover:shadow-xl',
    outlined: 'border-2 border-neutral-300 bg-transparent',
    filled: 'bg-neutral-50 border-neutral-200',
  };

  const paddings = {
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8',
  };

  const clickableStyles = onClick ? 'cursor-pointer hover:-translate-y-1' : '';

  return (
    <div
      className={clsx(baseStyles, variants[variant], paddings[padding], clickableStyles, className)}
      onClick={onClick}
    >
      {children}
    </div>
  );
};
