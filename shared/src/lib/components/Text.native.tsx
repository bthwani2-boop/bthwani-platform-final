import React from 'react';
import { Text as RNText, TextProps as RNTextProps } from 'react-native';
import { typography } from '../../ui/theme';

export type TextVariant = keyof typeof typography.textVariants;

export interface TextProps extends RNTextProps {
  variant?: TextVariant;
  color?: string;
}

export const Text: React.FC<TextProps> = ({
  variant = 'bodyMd',
  color,
  style,
  children,
  ...props
}) => {
  const variantStyle = typography.textVariants[variant];
  const colorStyle = color ? { color } : {};

  return (
    <RNText
      style={[variantStyle, colorStyle, style]}
      {...props}
    >
      {children}
    </RNText>
  );
};

// Pre-configured text components for common use cases
export const DisplayLg = (props: Omit<TextProps, 'variant'>) => (
  <Text variant="displayLg" {...props} />
);

export const DisplayMd = (props: Omit<TextProps, 'variant'>) => (
  <Text variant="displayMd" {...props} />
);

export const DisplaySm = (props: Omit<TextProps, 'variant'>) => (
  <Text variant="displaySm" {...props} />
);

export const HeadingLg = (props: Omit<TextProps, 'variant'>) => (
  <Text variant="headingLg" {...props} />
);

export const HeadingMd = (props: Omit<TextProps, 'variant'>) => (
  <Text variant="headingMd" {...props} />
);

export const HeadingSm = (props: Omit<TextProps, 'variant'>) => (
  <Text variant="headingSm" {...props} />
);

export const SubheadingLg = (props: Omit<TextProps, 'variant'>) => (
  <Text variant="subheadingLg" {...props} />
);

export const SubheadingMd = (props: Omit<TextProps, 'variant'>) => (
  <Text variant="subheadingMd" {...props} />
);

export const BodyLg = (props: Omit<TextProps, 'variant'>) => (
  <Text variant="bodyLg" {...props} />
);

export const BodyMd = (props: Omit<TextProps, 'variant'>) => (
  <Text variant="bodyMd" {...props} />
);

export const BodySm = (props: Omit<TextProps, 'variant'>) => (
  <Text variant="bodySm" {...props} />
);

export const Caption = (props: Omit<TextProps, 'variant'>) => (
  <Text variant="caption" {...props} />
);

export const Micro = (props: Omit<TextProps, 'variant'>) => (
  <Text variant="micro" {...props} />
);

export const Label = (props: Omit<TextProps, 'variant'>) => (
  <Text variant="label" {...props} />
);

export const ButtonText = (props: Omit<TextProps, 'variant'>) => (
  <Text variant="button" {...props} />
);
