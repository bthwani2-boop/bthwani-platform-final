import React from 'react';
import { TextInput, View, ViewStyle, TextInputProps } from 'react-native';
import { Text } from './Text';
import { colors, designSpacing as spacing } from '../../ui/theme';

export interface InputProps extends TextInputProps {
  error?: boolean;
  helperText?: string;
  label?: string;
  containerStyle?: ViewStyle;
}

export const Input: React.FC<InputProps> = ({
  error = false,
  helperText,
  label,
  containerStyle,
  style,
  placeholderTextColor,
  ...props
}) => {
  const inputStyle: ViewStyle = {
    borderWidth: 1,
    borderRadius: spacing.borderRadius.lg,
    paddingHorizontal: spacing.layoutSpacing.inputPaddingHorizontal,
    paddingVertical: spacing.layoutSpacing.inputPaddingVertical,
    fontSize: spacing.spacing[4], // 16px
    backgroundColor: colors.neutral.backgroundAlt,
    color: colors.text.primary,
    borderColor: error ? colors.semantic.error : colors.neutral.border,
    minHeight: spacing.touchTargets.recommended,
    textAlign: 'right', // RTL support
    ...style,
  };

  return (
    <View style={[{ marginBottom: spacing.spacing[4] }, containerStyle]}>
      {label && (
        <Text variant="label1" style={{ marginBottom: spacing.spacing[2] }}>
          {label}
        </Text>
      )}

      <TextInput
        style={inputStyle}
        placeholderTextColor={placeholderTextColor || colors.neutral.muted}
        {...props}
      />

      {helperText && (
        <Text
          variant="caption"
          color={error ? colors.semantic.error : colors.neutral.muted}
          style={{ marginTop: spacing.spacing[1] }}
        >
          {helperText}
        </Text>
      )}
    </View>
  );
};
