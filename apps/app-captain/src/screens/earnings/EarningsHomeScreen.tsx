import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, ActivityIndicator } from 'react-native';
import { useTranslation } from 'react-i18next';
import { wltService } from '../../services/wlt/wltService';
import { Earnings } from '../../types/wlt';
import { colors } from '../../../lib/tokens';


export const EarningsHomeScreen: React.FC = () => {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(true);
  const [earnings, setEarnings] = useState<Earnings | null>(null);

  useEffect(() => {
    loadEarnings();
  }, []);

  const loadEarnings = async () => {
    try {
      setLoading(true);
      const data = await wltService.getEarnings();
      setEarnings(data);
    } catch (error) {
      console.error('Error loading earnings:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !earnings) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary.main} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('earnings.today')}</Text>
        <Text style={styles.amount}>
          {earnings.today.toLocaleString()} {earnings.currency}
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('earnings.week')}</Text>
        <Text style={styles.amount}>
          {earnings.week.toLocaleString()} {earnings.currency}
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('earnings.month')}</Text>
        <Text style={styles.amount}>
          {earnings.month.toLocaleString()} {earnings.currency}
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('earnings.totalEarnings')}</Text>
        <Text style={styles.amount}>
          {earnings.totalEarnings.toLocaleString()} {earnings.currency}
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.neutral.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  section: {
    backgroundColor: '#fff',
    padding: padding: spacing[4],
    padding: padding: spacing[4],
    borderRadius: 8,
  },
  sectionTitle: {
    ...typography.textVariants.bodyLg,
    color: colors.neutral.textSubtle,
    marginBottom: spacing[2],
  },
  amount: {
    ...typography.textVariants.headingMd,
    fontWeight: 'bold',
    color: colors.primary.main,
  },
});










