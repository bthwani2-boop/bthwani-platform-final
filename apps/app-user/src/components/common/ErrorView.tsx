import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { tokens } from '../../lib/tokens';
import { Button } from '../ui/Button';
import { colors } from '../../../lib/tokens';


interface ErrorViewProps {
  message: string;
  onRetry?: () => void;
}

export const ErrorView: React.FC<ErrorViewProps> = ({ message, onRetry }) => {
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      <Text style={styles.errorText}>{message || t('common.error')}</Text>
      {onRetry && (
        <Button
          variant="primary"
          onPress={onRetry}
          style={styles.retryButton}
        >
          {t('common.retry')}
        </Button>
      )}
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
  errorText: {
    fontSize: tokens.typography.fontSizes.base,
    color: tokens.colors.semantic.error,
    marginBottom: tokens.spacing[4],
    textAlign: 'center',
  },
  retryButton: {
    marginTop: tokens.spacing[4],
  },
});












