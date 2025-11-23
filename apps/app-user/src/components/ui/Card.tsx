import React from 'react';
import { View, StyleSheet, ViewStyle, Pressable } from 'react-native';
import { tokens } from '../../lib/tokens';
import { colors } from '../../../lib/tokens';


export interface CardProps {
  children: React.ReactNode;
  variant?: 'default' | 'elevated' | 'outlined' | 'filled';
  padding?: keyof typeof tokens.spacing;
  margin?: keyof typeof tokens.spacing;
  borderRadius?: keyof typeof tokens.borderRadius;
  style?: ViewStyle;
  onPress?: () => void;
  disabled?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  variant = 'default',
  padding = 4,
  margin,
  borderRadius = 'lg',
  style,
  onPress,
  disabled = false,
}) => {
  const cardStyles = [
    styles.base,
    styles[variant],
    {
      padding: tokens.spacing[padding],
      borderRadius: tokens.borderRadius[borderRadius],
    },
    margin && { margin: tokens.spacing[margin] },
    style,
  ];

  if (onPress) {
    return (
      <Pressable
        style={({ pressed }) => [
          ...cardStyles,
          pressed && styles.pressed,
          disabled && styles.disabled,
        ]}
        onPress={onPress}
        disabled={disabled}
      >
        {children}
      </Pressable>
    );
  }

  return <View style={cardStyles}>{children}</View>;
};

const styles = StyleSheet.create({
  base: {
    backgroundColor: tokens.colors.background.primary,
    borderWidth: 1,
    borderColor: tokens.colors.neutral[200],
  },
  default: {
    shadowColor: tokens.colors.neutral[900],
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  elevated: {
    shadowColor: tokens.colors.neutral[900],
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  outlined: {
    borderWidth: 1,
    borderColor: tokens.colors.neutral[300],
    backgroundColor: 'transparent',
  },
  filled: {
    backgroundColor: tokens.colors.neutral[50],
    borderColor: tokens.colors.neutral[200],
  },
  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
  disabled: {
    opacity: 0.6,
  },
});












