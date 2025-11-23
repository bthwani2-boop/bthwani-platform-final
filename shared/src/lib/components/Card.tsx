import React from 'react';
import { View, TouchableOpacity, ViewStyle } from 'react-native';
import { colors, designSpacing as spacing } from '../../ui/theme';

export interface CardProps {
  children: React.ReactNode;
  variant?: 'default' | 'elevated' | 'outlined' | 'filled';
  padding?: 'sm' | 'md' | 'lg';
  style?: ViewStyle;
  onPress?: () => void;
}

export const Card: React.FC<CardProps> = ({
  children,
  variant = 'default',
  padding = 'md',
  style,
  onPress,
}) => {
  const baseStyle: ViewStyle = {
    backgroundColor: colors.background.primary,
    borderColor: colors.neutral.border,
    borderWidth: 1,
    borderRadius: spacing.borderRadius.xl,
  };

  const variantStyles: Record<string, ViewStyle> = {
    default: {
      ...spacing.shadows.sm,
    },
    elevated: {
      ...spacing.shadows.lg,
    },
    outlined: {
      borderWidth: 2,
      borderColor: colors.neutral.border,
      backgroundColor: 'transparent',
    },
    filled: {
      backgroundColor: colors.neutral.surface,
      borderColor: colors.neutral.border,
    },
  };

  const paddingStyles: Record<string, ViewStyle> = {
    sm: { padding: spacing.layoutSpacing.cardPadding },
    md: { padding: spacing.layoutSpacing.cardPaddingLarge },
    lg: { padding: spacing.spacing[8] },
  };

  const cardStyle: ViewStyle = {
    ...baseStyle,
    ...variantStyles[variant],
    ...paddingStyles[padding],
    ...style,
  };

  if (onPress) {
    return (
      <TouchableOpacity style={cardStyle} onPress={onPress} activeOpacity={0.8}>
        {children}
      </TouchableOpacity>
    );
  }

  return (
    <View style={cardStyle}>
      {children}
    </View>
  );
};
