import React from 'react';
import { clsx } from 'clsx';
import { tokens } from '../tokens';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  children: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  loading = false,
  className,
  children,
  disabled,
  ...props
}) => {
  const baseStyles = clsx(
    'font-semibold rounded-xl transition-all duration-300',
    'focus:outline-none focus:ring-2 focus:ring-offset-2',
    'disabled:opacity-50 disabled:cursor-not-allowed',
    'active:scale-95'
  );

  const variants = {
    primary: clsx(
      'bg-primary-main text-primary-onPrimary',
      'hover:bg-primary-strong focus:ring-primary-main',
      'shadow-md hover:shadow-lg'
    ),
    secondary: clsx(
      'bg-secondary-main text-secondary-onSecondary',
      'hover:bg-secondary-strong focus:ring-secondary-main',
      'shadow-md hover:shadow-lg'
    ),
    outline: clsx(
      'border-2 border-primary-main text-primary-main',
      'hover:bg-primary-main hover:text-primary-onPrimary',
      'focus:ring-primary-main'
    ),
    ghost: clsx(
      'text-text-secondary hover:bg-neutral-100',
      'focus:ring-neutral-300'
    ),
    danger: clsx(
      'bg-semantic-error text-white',
      'hover:bg-red-700 focus:ring-semantic-error',
      'shadow-md hover:shadow-lg'
    ),
  };

  const sizes = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-3 text-base',
    lg: 'px-8 py-4 text-lg',
  };

  return (
    <button
      className={clsx(baseStyles, variants[variant], sizes[size], className)}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <span className="flex items-center gap-2">
          <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-current"></span>
          {children}
        </span>
      ) : (
        children
      )}
    </button>
  );
};
