import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { wltService } from '../../services/wlt/wltService';
import { dshService } from '../../services/dsh/dshService';
import { FinanceOverview } from '../../types/wlt';
import { Order } from '../../types/dsh';
import { colors } from '../../../lib/tokens';


export const DashboardScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<any>();
  const [loading, setLoading] = useState(true);
  const [financeOverview, setFinanceOverview] = useState<FinanceOverview | null>(null);
  const [pendingOrders, setPendingOrders] = useState<Order[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [finance, orders] = await Promise.all([
        wltService.getFinanceOverview(),
        dshService.getOrders('pending', 1, 5),
      ]);
      setFinanceOverview(finance);
      setPendingOrders(orders.data || []);
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary.main} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('dashboard.orders')}</Text>
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{pendingOrders.length}</Text>
            <Text style={styles.statLabel}>{t('dashboard.pending')}</Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('dashboard.revenue')}</Text>
        {financeOverview && (
          <View style={styles.financeCard}>
            <Text style={styles.financeLabel}>{t('dashboard.today')}</Text>
            <Text style={styles.financeValue}>
              {financeOverview.sales.toLocaleString()} {financeOverview.currency}
            </Text>
            <Text style={styles.financeLabel}>{t('dashboard.netPayable')}</Text>
            <Text style={styles.financeValue}>
              {financeOverview.netPayable.toLocaleString()} {financeOverview.currency}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('dashboard.quickActions')}</Text>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => navigation.navigate('Orders', { screen: 'OrdersList' })}
        >
          <Text style={styles.actionButtonText}>{t('dashboard.acceptOrder')}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => navigation.navigate('Finance', { screen: 'FinanceHome' })}
        >
          <Text style={styles.actionButtonText}>{t('dashboard.viewFinance')}</Text>
        </TouchableOpacity>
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
    ...typography.textVariants.subheadingMd,
    fontWeight: 'bold',
    marginBottom: spacing[4],
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statCard: {
    alignItems: 'center',
  },
  statValue: {
    ...typography.textVariants.displayLg,
    fontWeight: 'bold',
    color: colors.primary.main,
  },
  statLabel: {
    ...typography.textVariants.bodyMd,
    color: colors.neutral.textSubtle,
    marginTop: 4,
  },
  financeCard: {
    marginTop: 8,
  },
  financeLabel: {
    ...typography.textVariants.bodyMd,
    color: colors.neutral.textSubtle,
    marginTop: 8,
  },
  financeValue: {
    ...typography.textVariants.headingMd,
    fontWeight: 'bold',
    color: '#000',
  },
  actionButton: {
    backgroundColor: colors.primary.main,
    padding: padding: spacing[4],
    borderRadius: 8,
    marginTop: 8,
    alignItems: 'center',
  },
  actionButtonText: {
    color: '#fff',
    ...typography.textVariants.bodyLg,
    fontWeight: 'bold',
  },
});










