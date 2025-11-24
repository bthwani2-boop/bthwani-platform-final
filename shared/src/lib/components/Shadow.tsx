import React from 'react';
import { View, ViewProps } from 'react-native';
import { shadows } from '../../ui/theme';

export type ShadowSize = keyof typeof shadows;

export interface ShadowProps extends ViewProps {
  size?: ShadowSize;
  children?: React.ReactNode;
}

export const Shadow: React.FC<ShadowProps> = ({
  size = 'base',
  style,
  children,
  ...props
}) => {
  const shadowStyle = shadows[size];

  return (
    <View
      style={[
        shadowStyle,
        style,
      ]}
      {...props}
    >
      {children}
    </View>
  );
};

// Pre-configured shadow components for common use cases
export const ShadowView = {
  // Standard shadows
  none: (props: Omit<ShadowProps, 'size'>) => <Shadow size="sm" {...props} />, // Note: using sm as base, none would be no shadow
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
  buttonPressed: (props: Omit<ShadowProps, 'size'>) => (
    <View style={[{ shadowOpacity: 0.05, shadowRadius: 1, elevation: 0 }]} {...props} />
  ),

  // Surface shadows
  modal: (props: Omit<ShadowProps, 'size'>) => <Shadow size="lg" {...props} />,
  popover: (props: Omit<ShadowProps, 'size'>) => <Shadow size="md" {...props} />,
  tooltip: (props: Omit<ShadowProps, 'size'>) => <Shadow size="base" {...props} />,
  dropdown: (props: Omit<ShadowProps, 'size'>) => <Shadow size="md" {...props} />,
};
