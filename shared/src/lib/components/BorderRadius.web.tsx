import React from 'react';
import { clsx } from 'clsx';

export type BorderRadiusSize =
  | 'none'
  | 'sm'
  | 'base'
  | 'md'
  | 'lg'
  | 'xl'
  | '2xl'
  | 'full';

export interface BorderRadiusProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: BorderRadiusSize;
  children?: React.ReactNode;
}

export const BorderRadius: React.FC<BorderRadiusProps> = ({
  size = 'base',
  className,
  children,
  ...props
}) => {
  const radiusClass = size === 'full' ? 'rounded-full' : `rounded-${size}`;

  return (
    <div
      className={clsx(radiusClass, className)}
      {...props}
    >
      {children}
    </div>
  );
};

// Pre-configured border radius components for common use cases
export const RoundedView = {
  // Standard rounded views
  none: (props: Omit<BorderRadiusProps, 'size'>) => <BorderRadius size="none" {...props} />,
  sm: (props: Omit<BorderRadiusProps, 'size'>) => <BorderRadius size="sm" {...props} />,
  base: (props: Omit<BorderRadiusProps, 'size'>) => <BorderRadius size="base" {...props} />,
  md: (props: Omit<BorderRadiusProps, 'size'>) => <BorderRadius size="md" {...props} />,
  lg: (props: Omit<BorderRadiusProps, 'size'>) => <BorderRadius size="lg" {...props} />,
  xl: (props: Omit<BorderRadiusProps, 'size'>) => <BorderRadius size="xl" {...props} />,
  '2xl': (props: Omit<BorderRadiusProps, 'size'>) => <BorderRadius size="2xl" {...props} />,
  full: (props: Omit<BorderRadiusProps, 'size'>) => <BorderRadius size="full" {...props} />,

  // Shape-specific views
  circle: (props: Omit<BorderRadiusProps, 'size'>) => <BorderRadius size="full" {...props} />,
  pill: (props: Omit<BorderRadiusProps, 'size'>) => <BorderRadius size="full" {...props} />,
  square: (props: Omit<BorderRadiusProps, 'size'>) => <BorderRadius size="none" {...props} />,
};
