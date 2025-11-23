import React, { forwardRef } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TextInputProps,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { tokens } from '../../lib/tokens';
import { colors } from '../../../lib/tokens';


export interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  helperText?: string;
  containerStyle?: ViewStyle;
  labelStyle?: TextStyle;
  inputStyle?: TextStyle;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Input = forwardRef<TextInput, InputProps>(
  (
    {
      label,
      error,
      helperText,
      containerStyle,
      labelStyle,
      inputStyle,
      leftIcon,
      rightIcon,
      placeholder,
      ...props
    },
    ref,
  ) => {
    return (
      <View style={[styles.container, containerStyle]}>
        {label && (
          <Text style={[styles.label, labelStyle]}>
            {label}
            {props.required && <Text style={styles.required}> *</Text>}
          </Text>
        )}

        <View
          style={[
            styles.inputContainer,
            error && styles.inputContainerError,
            leftIcon && styles.inputContainerWithLeftIcon,
            rightIcon && styles.inputContainerWithRightIcon,
          ]}
        >
          {leftIcon && <View style={styles.leftIcon}>{leftIcon}</View>}

          <TextInput
            ref={ref}
            style={[styles.input, inputStyle]}
            placeholder={placeholder}
            placeholderTextColor={tokens.colors.text.muted}
            {...props}
          />

          {rightIcon && <View style={styles.rightIcon}>{rightIcon}</View>}
        </View>

        {error && <Text style={styles.errorText}>{error}</Text>}
        {helperText && !error && (
          <Text style={styles.helperText}>{helperText}</Text>
        )}
      </View>
    );
  },
);

Input.displayName = 'Input';

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  label: {
    fontSize: tokens.typography.fontSizes.sm,
    fontWeight: tokens.typography.fontWeights.medium,
    color: tokens.colors.text.primary,
    marginBottom: tokens.spacing[2],
    fontFamily: tokens.typography.fontFamilies.arabic[0],
  },
  required: {
    color: tokens.colors.semantic.error,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: tokens.colors.neutral[300],
    borderRadius: tokens.borderRadius.lg,
    backgroundColor: tokens.colors.background.primary,
    minHeight: tokens.spacing[12],
    paddingHorizontal: tokens.spacing[4],
  },
  inputContainerError: {
    borderColor: tokens.colors.semantic.error,
  },
  inputContainerWithLeftIcon: {
    paddingLeft: tokens.spacing[3],
  },
  inputContainerWithRightIcon: {
    paddingRight: tokens.spacing[3],
  },
  leftIcon: {
    marginRight: tokens.spacing[3],
  },
  rightIcon: {
    marginLeft: tokens.spacing[3],
  },
  input: {
    flex: 1,
    fontSize: tokens.typography.fontSizes.base,
    color: tokens.colors.text.primary,
    fontFamily: tokens.typography.fontFamilies.arabic[0],
    paddingVertical: tokens.spacing[3],
    textAlign: 'right', // RTL support
  },
  errorText: {
    fontSize: tokens.typography.fontSizes.sm,
    color: tokens.colors.semantic.error,
    marginTop: tokens.spacing[1],
    fontFamily: tokens.typography.fontFamilies.arabic[0],
  },
  helperText: {
    fontSize: tokens.typography.fontSizes.sm,
    color: tokens.colors.text.muted,
    marginTop: tokens.spacing[1],
    fontFamily: tokens.typography.fontFamilies.arabic[0],
  },
});












