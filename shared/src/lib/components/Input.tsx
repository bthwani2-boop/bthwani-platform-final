import React, { forwardRef } from 'react';
import { clsx } from 'clsx';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, helperText, leftIcon, rightIcon, className, ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={props.id}
            className="block text-sm font-semibold text-text-primary mb-2"
          >
            {label}
            {props.required && <span className="text-semantic-error ml-1">*</span>}
          </label>
        )}

        <div className={clsx(
          'flex items-center border rounded-xl bg-background-primary px-4 py-3',
          'focus-within:ring-2 focus-within:ring-primary-main focus-within:border-primary-main',
          'transition-all duration-200',
          error ? 'border-semantic-error focus-within:ring-semantic-error' : 'border-neutral-300',
          leftIcon && 'pl-3',
          rightIcon && 'pr-3'
        )}>
          {leftIcon && <div className="mr-3 text-text-muted">{leftIcon}</div>}

          <input
            ref={ref}
            className={clsx(
              'flex-1 bg-transparent border-none outline-none',
              'text-text-primary placeholder-text-muted',
              'text-base',
              className
            )}
            {...props}
          />

          {rightIcon && <div className="ml-3 text-text-muted">{rightIcon}</div>}
        </div>

        {error && (
          <p className="mt-2 text-sm text-semantic-error">{error}</p>
        )}

        {helperText && !error && (
          <p className="mt-2 text-sm text-text-muted">{helperText}</p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
