import React from 'react';
import { View, ActivityIndicator, StyleSheet, Text } from 'react-native';
import { useTranslation } from 'react-i18next';
import { tokens } from '../../lib/tokens';
import { colors } from '../../../lib/tokens';


interface LoadingSpinnerProps {
  message?: string;
  size?: 'small' | 'large';
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  message,
  size = 'large',
}) => {
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      <ActivityIndicator size={size} color={tokens.colors.primary.main} />
      {message && <Text style={styles.message}>{message}</Text>}
      {!message && <Text style={styles.message}>{t('common.loading')}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: tokens.spacing[6],
  },
  message: {
    marginTop: tokens.spacing[4],
    fontSize: tokens.typography.fontSizes.sm,
    color: tokens.colors.text.secondary,
    textAlign: 'center',
  },
});












