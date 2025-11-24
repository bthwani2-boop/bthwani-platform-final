import React from 'react';
import { clsx } from 'clsx';

export type SpacingSize =
  | '0'
  | '1'
  | '2'
  | '3'
  | '4'
  | '5'
  | '6'
  | '8'
  | '10'
  | '12'
  | '16'
  | '20'
  | '24'
  | 'xs'
  | 'sm'
  | 'md'
  | 'lg'
  | 'xl'
  | '2xl'
  | '3xl';

export type SpacingDirection = 'horizontal' | 'vertical' | 'both';

export interface SpacingProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: SpacingSize;
  direction?: SpacingDirection;
  children?: React.ReactNode;
}

// Size mapping for convenience
const sizeMap: Record<string, string> = {
  xs: '1',    // spacing-1 (4px)
  sm: '2',    // spacing-2 (8px)
  md: '4',    // spacing-4 (16px)
  lg: '6',    // spacing-6 (24px)
  xl: '8',    // spacing-8 (32px)
  '2xl': '12', // spacing-12 (48px)
  '3xl': '16', // spacing-16 (64px)
};

export const Spacing: React.FC<SpacingProps> = ({
  size = 'md',
  direction = 'vertical',
  children,
  className,
  ...props
}) => {
  const spacingKey = sizeMap[size] || size;
  let spacingClass = '';

  switch (direction) {
    case 'horizontal':
      spacingClass = `w-${spacingKey}`;
      break;
    case 'vertical':
      spacingClass = `h-${spacingKey}`;
      break;
    case 'both':
      spacingClass = `w-${spacingKey} h-${spacingKey}`;
      break;
  }

  return (
    <div
      className={clsx(spacingClass, className)}
      {...props}
    >
      {children}
    </div>
  );
};

// Pre-configured spacing components for common use cases
export const Spacer = {
  // Vertical spacers
  xs: (props?: Omit<SpacingProps, 'size'>) => <Spacing size="xs" direction="vertical" {...props} />,
  sm: (props?: Omit<SpacingProps, 'size'>) => <Spacing size="sm" direction="vertical" {...props} />,
  md: (props?: Omit<SpacingProps, 'size'>) => <Spacing size="md" direction="vertical" {...props} />,
  lg: (props?: Omit<SpacingProps, 'size'>) => <Spacing size="lg" direction="vertical" {...props} />,
  xl: (props?: Omit<SpacingProps, 'size'>) => <Spacing size="xl" direction="vertical" {...props} />,
  '2xl': (props?: Omit<SpacingProps, 'size'>) => <Spacing size="2xl" direction="vertical" {...props} />,
  '3xl': (props?: Omit<SpacingProps, 'size'>) => <Spacing size="3xl" direction="vertical" {...props} />,

  // Horizontal spacers
  horizontal: {
    xs: (props?: Omit<SpacingProps, 'size'>) => <Spacing size="xs" direction="horizontal" {...props} />,
    sm: (props?: Omit<SpacingProps, 'size'>) => <Spacing size="sm" direction="horizontal" {...props} />,
    md: (props?: Omit<SpacingProps, 'size'>) => <Spacing size="md" direction="horizontal" {...props} />,
    lg: (props?: Omit<SpacingProps, 'size'>) => <Spacing size="lg" direction="horizontal" {...props} />,
    xl: (props?: Omit<SpacingProps, 'size'>) => <Spacing size="xl" direction="horizontal" {...props} />,
    '2xl': (props?: Omit<SpacingProps, 'size'>) => <Spacing size="2xl" direction="horizontal" {...props} />,
    '3xl': (props?: Omit<SpacingProps, 'size'>) => <Spacing size="3xl" direction="horizontal" {...props} />,
  },

  // Square spacers
  square: {
    xs: (props?: Omit<SpacingProps, 'size'>) => <Spacing size="xs" direction="both" {...props} />,
    sm: (props?: Omit<SpacingProps, 'size'>) => <Spacing size="sm" direction="both" {...props} />,
    md: (props?: Omit<SpacingProps, 'size'>) => <Spacing size="md" direction="both" {...props} />,
    lg: (props?: Omit<SpacingProps, 'size'>) => <Spacing size="lg" direction="both" {...props} />,
    xl: (props?: Omit<SpacingProps, 'size'>) => <Spacing size="xl" direction="both" {...props} />,
    '2xl': (props?: Omit<SpacingProps, 'size'>) => <Spacing size="2xl" direction="both" {...props} />,
    '3xl': (props?: Omit<SpacingProps, 'size'>) => <Spacing size="3xl" direction="both" {...props} />,
  },
};

// Layout spacing presets
export const LayoutSpacing = {
  // Page layouts
  pagePadding: <Spacing size="6" direction="both" />, // spacing-6 (24px)

  // Section spacing
  sectionGap: <Spacing size="8" direction="vertical" />, // spacing-8 (32px)
  componentGap: <Spacing size="4" direction="vertical" />, // spacing-4 (16px)

  // Card spacing
  cardPadding: <Spacing size="4" direction="both" />, // spacing-4 (16px)
  cardPaddingLarge: <Spacing size="6" direction="both" />, // spacing-6 (24px)

  // Button spacing
  buttonSpacing: <Spacing size="4" direction="horizontal" />, // spacing-4 (16px)

  // Input spacing
  inputPadding: <Spacing size="4" direction="both" />, // spacing-4 (16px)

  // Modal spacing
  modalPadding: <Spacing size="6" direction="both" />, // spacing-6 (24px)
  modalHeaderGap: <Spacing size="4" direction="vertical" />, // spacing-4 (16px)

  // List spacing
  listItemGap: <Spacing size="3" direction="vertical" />, // spacing-3 (12px)
  listItemPadding: <Spacing size="4" direction="both" />, // spacing-4 (16px)
};
