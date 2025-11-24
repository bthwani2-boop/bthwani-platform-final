import React from 'react';
import { View, ViewProps } from 'react-native';
import { spacing } from '../../ui/theme';

export type SpacingSize =
  | keyof typeof spacing
  | 'xs'
  | 'sm'
  | 'md'
  | 'lg'
  | 'xl'
  | '2xl'
  | '3xl';

export type SpacingDirection = 'horizontal' | 'vertical' | 'both';

export interface SpacingProps extends ViewProps {
  size?: SpacingSize;
  direction?: SpacingDirection;
  children?: React.ReactNode;
}

// Size mapping for convenience
const sizeMap: Record<string, keyof typeof spacing> = {
  xs: 1,    // 4px
  sm: 2,    // 8px
  md: 4,    // 16px
  lg: 6,    // 24px
  xl: 8,    // 32px
  '2xl': 12, // 48px
  '3xl': 16, // 64px
};

export const Spacing: React.FC<SpacingProps> = ({
  size = 'md',
  direction = 'vertical',
  children,
  style,
  ...props
}) => {
  const spacingKey = sizeMap[size] || (size as keyof typeof spacing);
  const spacingValue = spacing[spacingKey];

  let spacingStyle = {};

  switch (direction) {
    case 'horizontal':
      spacingStyle = { width: spacingValue };
      break;
    case 'vertical':
      spacingStyle = { height: spacingValue };
      break;
    case 'both':
      spacingStyle = {
        width: spacingValue,
        height: spacingValue
      };
      break;
  }

  return (
    <View style={[spacingStyle, style]} {...props}>
      {children}
    </View>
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
  pagePadding: <Spacing size={6} direction="both" />, // 24px

  // Section spacing
  sectionGap: <Spacing size={8} direction="vertical" />, // 32px
  componentGap: <Spacing size={4} direction="vertical" />, // 16px

  // Card spacing
  cardPadding: <Spacing size={4} direction="both" />, // 16px
  cardPaddingLarge: <Spacing size={6} direction="both" />, // 24px

  // Button spacing
  buttonSpacing: <Spacing size={4} direction="horizontal" />, // 16px

  // Input spacing
  inputPadding: <Spacing size={4} direction="both" />, // 16px

  // Modal spacing
  modalPadding: <Spacing size={6} direction="both" />, // 24px
  modalHeaderGap: <Spacing size={4} direction="vertical" />, // 16px

  // List spacing
  listItemGap: <Spacing size={3} direction="vertical" />, // 12px
  listItemPadding: <Spacing size={4} direction="both" />, // 16px
};
