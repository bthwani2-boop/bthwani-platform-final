import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { DshOrdersScreen } from '../dsh/DshOrdersScreen';
import { colors } from '../../../lib/tokens';


export const OrdersScreen: React.FC = () => {
  // For now, show DSH orders
  // In the future, this can be a unified orders screen showing orders from all services
  return <DshOrdersScreen />;
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.neutral.background,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    ...typography.textVariants.subheadingMd,
    fontWeight: '600',
    color: colors.neutral.textSubtle,
    marginBottom: spacing[2],
    textAlign: 'center',
  },
  emptySubtext: {
    ...typography.textVariants.bodyMd,
    color: colors.neutral.muted,
    textAlign: 'center',
  },
});












