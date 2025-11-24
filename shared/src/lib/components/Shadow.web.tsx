import React from 'react';
import { clsx } from 'clsx';

export type ShadowSize = 'sm' | 'base' | 'md' | 'lg' | 'xl' | 'none';

export interface ShadowProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: ShadowSize;
  children?: React.ReactNode;
}

export const Shadow: React.FC<ShadowProps> = ({
  size = 'base',
  className,
  children,
  ...props
}) => {
  const shadowClass = size === 'none' ? '' : `shadow-${size}`;

  return (
    <div
      className={clsx(shadowClass, className)}
      {...props}
    >
      {children}
    </div>
  );
};

// Pre-configured shadow components for common use cases
export const ShadowView = {
  // Standard shadows
  none: (props: Omit<ShadowProps, 'size'>) => <Shadow size="none" {...props} />,
  sm: (props: Omit<ShadowProps, 'size'>) => <Shadow size="sm" {...props} />,
  base: (props: Omit<ShadowProps, 'size'>) => <Shadow size="base" {...props} />,
  md: (props: Omit<ShadowProps, 'size'>) => <Shadow size="md" {...props} />,
  lg: (props: Omit<ShadowProps, 'size'>) => <Shadow size="lg" {...props} />,
  xl: (props: Omit<ShadowProps, 'size'>) => <Shadow size="xl" {...props} />,

  // Semantic shadows
  card: (props: Omit<ShadowProps, 'size'>) => <Shadow size="sm" {...props} />,
  cardElevated: (props: Omit<ShadowProps, 'size'>) => <Shadow size="base" {...props} />,
  cardRaised: (props: Omit<ShadowProps, 'size'>) => <Shadow size="md" {...props} />,
  cardFloating: (props: Omit<ShadowProps, 'size'>) => <Shadow size="lg" {...props} />,

  // Interactive shadows
  button: (props: Omit<ShadowProps, 'size'>) => <Shadow size="sm" {...props} />,
  buttonPressed: (props: Omit<ShadowProps, 'size'>) => <Shadow size="none" {...props} />,

  // Surface shadows
  modal: (props: Omit<ShadowProps, 'size'>) => <Shadow size="lg" {...props} />,
  popover: (props: Omit<ShadowProps, 'size'>) => <Shadow size="md" {...props} />,
  tooltip: (props: Omit<ShadowProps, 'size'>) => <Shadow size="base" {...props} />,
  dropdown: (props: Omit<ShadowProps, 'size'>) => <Shadow size="md" {...props} />,
};
