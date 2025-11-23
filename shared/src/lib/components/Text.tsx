import React from 'react';
import { Text as RNText, TextProps as RNTextProps } from 'react-native';
import { typography, textVariants } from '../../ui/theme';

export type TextVariant =
  | 'display1'
  | 'display2'
  | 'headline1'
  | 'headline2'
  | 'headline3'
  | 'title1'
  | 'title2'
  | 'body1'
  | 'body2'
  | 'label1'
  | 'label2'
  | 'caption'
  | 'button'
  | 'buttonSmall';

export interface TextProps extends RNTextProps {
  variant?: TextVariant;
  color?: string;
}

export const Text: React.FC<TextProps> = ({
  variant = 'body1',
  color,
  style,
  children,
  ...props
}) => {
  const variantStyle = textVariants[variant];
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
export const Display1 = (props: Omit<TextProps, 'variant'>) => (
  <Text variant="display1" {...props} />
);

export const Display2 = (props: Omit<TextProps, 'variant'>) => (
  <Text variant="display2" {...props} />
);

export const Headline1 = (props: Omit<TextProps, 'variant'>) => (
  <Text variant="headline1" {...props} />
);

export const Headline2 = (props: Omit<TextProps, 'variant'>) => (
  <Text variant="headline2" {...props} />
);

export const Headline3 = (props: Omit<TextProps, 'variant'>) => (
  <Text variant="headline3" {...props} />
);

export const Title1 = (props: Omit<TextProps, 'variant'>) => (
  <Text variant="title1" {...props} />
);

export const Title2 = (props: Omit<TextProps, 'variant'>) => (
  <Text variant="title2" {...props} />
);

export const Body1 = (props: Omit<TextProps, 'variant'>) => (
  <Text variant="body1" {...props} />
);

export const Body2 = (props: Omit<TextProps, 'variant'>) => (
  <Text variant="body2" {...props} />
);

export const Label1 = (props: Omit<TextProps, 'variant'>) => (
  <Text variant="label1" {...props} />
);

export const Label2 = (props: Omit<TextProps, 'variant'>) => (
  <Text variant="label2" {...props} />
);

export const Caption = (props: Omit<TextProps, 'variant'>) => (
  <Text variant="caption" {...props} />
);
