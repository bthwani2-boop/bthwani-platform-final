'use client';

import { ReactNode } from 'react';
import { cn } from '../../lib/utils';

interface CardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  onClick?: () => void;
  variant?: 'default' | 'primary' | 'accent';
}

export default function Card({
  children,
  className,
  hover = false,
  onClick,
  variant = 'default',
}: CardProps) {
  const variantStyles = {
    default: 'bg-white border-gray-200',
    primary: 'bg-primary-soft border-primary-medium',
    accent: 'bg-accent-soft border-accent-medium',
  };

  return (
    <div
      className={cn(
        'rounded-2xl shadow-soft border p-6 transition-all duration-300',
        variantStyles[variant],
        hover && 'hover:shadow-medium hover:-translate-y-1',
        onClick && 'cursor-pointer',
        className,
      )}
      onClick={onClick}
    >
      {children}
    </div>
  );
}
