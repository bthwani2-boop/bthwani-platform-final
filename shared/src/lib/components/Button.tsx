import React from 'react';
import { TouchableOpacity, ViewStyle, ActivityIndicator, View } from 'react-native';
import { Text } from './Text';
import { colors, designSpacing as spacing, typography } from '../../ui/theme';

export interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  disabled?: boolean;
  children: React.ReactNode;
  style?: ViewStyle;
  onPress?: () => void;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  children,
  style,
  onPress,
  ...props
}) => {
  const baseStyle: ViewStyle = {
    borderRadius: spacing.borderRadius.xl,
    alignItems: 'center',
    justifyContent: 'center',
    ...spacing.shadows.sm,
  };

  const variantStyles: Record<string, ViewStyle> = {
    primary: {
      backgroundColor: colors.primary.main,
      ...spacing.shadows.md,
    },
    secondary: {
      backgroundColor: colors.secondary.main,
      ...spacing.shadows.md,
    },
    outline: {
      backgroundColor: 'transparent',
      borderWidth: 2,
      borderColor: colors.primary.main,
    },
    ghost: {
      backgroundColor: 'transparent',
    },
    danger: {
      backgroundColor: colors.semantic.error,
      ...spacing.shadows.md,
    },
  };

  const sizeStyles: Record<string, ViewStyle> = {
    sm: {
      paddingHorizontal: spacing.layoutSpacing.buttonPaddingHorizontal,
      paddingVertical: spacing.layoutSpacing.buttonSmallPaddingVertical,
      minHeight: spacing.touchTargets.minimum,
    },
    md: {
      paddingHorizontal: spacing.layoutSpacing.buttonPaddingHorizontal,
      paddingVertical: spacing.layoutSpacing.buttonPaddingVertical,
      minHeight: spacing.touchTargets.recommended,
    },
    lg: {
      paddingHorizontal: spacing.spacing[8],
      paddingVertical: spacing.spacing[4],
      minHeight: spacing.touchTargets.comfortable,
    },
  };

  const buttonStyle: ViewStyle = {
    ...baseStyle,
    ...variantStyles[variant],
    ...sizeStyles[size],
    ...(disabled && { opacity: 0.5 }),
    ...style,
  };

  const textVariant = size === 'sm' ? 'buttonSmall' : 'button';
  const textColor = variant === 'primary' ? colors.primary.onPrimary :
                   variant === 'secondary' ? colors.secondary.onSecondary :
                   variant === 'danger' ? colors.background.primary :
                   variant === 'outline' || variant === 'ghost' ? colors.primary.main :
                   colors.neutral.muted;

  return (
    <TouchableOpacity
      style={buttonStyle}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
      {...props}
    >
      {loading ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.spacing[2] }}>
          <ActivityIndicator size="small" color={textColor} />
          <Text variant={textVariant} color={textColor}>
            {children}
          </Text>
        </View>
      ) : (
        <Text variant={textVariant} color={textColor}>
          {children}
        </Text>
      )}
    </TouchableOpacity>
  );
};
