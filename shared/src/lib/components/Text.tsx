import React from 'react';
import { clsx } from 'clsx';
import { typography } from '../../ui/theme';

export type TextVariant = keyof typeof typography.textVariants;

export interface TextProps extends React.HTMLAttributes<HTMLParagraphElement> {
  variant?: TextVariant;
  color?: string;
  children: React.ReactNode;
}

export const Text: React.FC<TextProps> = ({
  variant = 'bodyMd',
  color,
  className,
  children,
  ...props
}) => {
  const variantStyle = typography.textVariants[variant];
  const colorClass = color ? `text-[${color}]` : '';

  return (
    <p
      className={clsx(
        'font-medium', // Default font weight
        colorClass,
        className
      )}
      style={{
        fontSize: variantStyle.fontSize,
        lineHeight: variantStyle.lineHeight,
        fontWeight: variantStyle.fontWeight,
        fontFamily: variantStyle.fontFamily,
      }}
      {...props}
    >
      {children}
    </p>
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
