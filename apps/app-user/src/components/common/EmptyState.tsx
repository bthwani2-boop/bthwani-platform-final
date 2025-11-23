import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { tokens } from '../../lib/tokens';
import { colors } from '../../../lib/tokens';


interface EmptyStateProps {
  title: string;
  message?: string;
  icon?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  message,
  icon,
}) => {
  return (
    <View style={styles.container}>
      {icon && <View style={styles.iconContainer}>{icon}</View>}
      <Text style={styles.title}>{title}</Text>
      {message && <Text style={styles.message}>{message}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: tokens.spacing[8],
  },
  iconContainer: {
    marginBottom: tokens.spacing[4],
  },
  title: {
    fontSize: tokens.typography.fontSizes.lg,
    fontWeight: tokens.typography.fontWeights.semibold,
    color: tokens.colors.text.secondary,
    marginBottom: tokens.spacing[2],
    textAlign: 'center',
  },
  message: {
    fontSize: tokens.typography.fontSizes.sm,
    color: tokens.colors.text.muted,
    textAlign: 'center',
  },
});












