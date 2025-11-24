import React from 'react';
import { View, ViewProps } from 'react-native';
import { borderRadius } from '../../ui/theme';

export type BorderRadiusSize = keyof typeof borderRadius;

export interface BorderRadiusProps extends ViewProps {
  size?: BorderRadiusSize;
  children?: React.ReactNode;
}

export const BorderRadius: React.FC<BorderRadiusProps> = ({
  size = 'base',
  style,
  children,
  ...props
}) => {
  const radiusValue = borderRadius[size];

  return (
    <View
      style={[
        {
          borderRadius: radiusValue,
        },
        style,
      ]}
      {...props}
    >
      {children}
    </View>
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
