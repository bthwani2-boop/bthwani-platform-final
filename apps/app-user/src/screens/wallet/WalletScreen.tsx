import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { useWltStore } from '../../store/wltStore';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { ErrorView } from '../../components/common/ErrorView';
import { colors } from '../../../lib/tokens';


export const WalletScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<any>();
  const {
    wallet,
    walletLoading,
    walletError,
    fetchWallet,
    fetchTransactions,
    transactions,
  } = useWltStore();
  const [refreshing, setRefreshing] = React.useState(false);

  useEffect(() => {
    fetchWallet();
    fetchTransactions();
  }, [fetchWallet, fetchTransactions]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await Promise.all([fetchWallet(), fetchTransactions()]);
    setRefreshing(false);
  };

  if (walletLoading && !wallet) {
    return <LoadingSpinner message="جاري التحميل..." />;
  }

  if (walletError && !wallet) {
    return <ErrorView message={walletError} onRetry={fetchWallet} />;
  }

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }>
        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>{t('wallet.balance')}</Text>
          <Text style={styles.balanceAmount}>
            {wallet?.balance.toFixed(2) || '0.00'} {wallet?.currency || 'ر.ي'}
          </Text>
          {wallet && wallet.availableBalance !== wallet.balance && (
            <Text style={styles.availableBalance}>
              متاح: {wallet.availableBalance.toFixed(2)} {wallet.currency}
            </Text>
          )}
        </View>

        <View style={styles.quickActions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('WltTransactions')}>
            <Text style={styles.actionButtonText}>الحركات</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('WltPaymentMethods')}>
            <Text style={styles.actionButtonText}>طرق الدفع</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{t('wallet.transactions')}</Text>
            <TouchableOpacity
              onPress={() => navigation.navigate('WltTransactions')}>
              <Text style={styles.seeAllText}>عرض الكل ›</Text>
            </TouchableOpacity>
          </View>
          {transactions.length > 0 ? (
            transactions.slice(0, 5).map(transaction => (
              <View key={transaction.id} style={styles.transactionItem}>
                <View style={styles.transactionInfo}>
                  <Text style={styles.transactionDescription}>
                    {transaction.descriptionAr}
                  </Text>
                  <Text style={styles.transactionDate}>
                    {new Date(transaction.createdAt).toLocaleDateString(
                      'ar-YE',
                    )}
                  </Text>
                </View>
                <Text
                  style={[
                    styles.transactionAmount,
                    transaction.type === 'credit'
                      ? styles.transactionAmountCredit
                      : styles.transactionAmountDebit,
                  ]}>
                  {transaction.type === 'credit' ? '+' : '-'}
                  {transaction.amount.toFixed(2)} {transaction.currency}
                </Text>
              </View>
            ))
          ) : (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>لا توجد حركات مالية</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.neutral.background,
  },
  scrollView: {
    flex: 1,
  },
  balanceCard: {
    backgroundColor: colors.primary.main,
    padding: padding: spacing[6],
    padding: padding: spacing[4],
    borderRadius: 12,
  },
  balanceLabel: {
    ...typography.textVariants.bodyMd,
    color: '#fff',
    opacity: 0.9,
    marginBottom: spacing[2],
    textAlign: 'right',
  },
  balanceAmount: {
    ...typography.textVariants.displayLg,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'right',
  },
  section: {
    padding: padding: spacing[4],
  },
  sectionTitle: {
    ...typography.textVariants.subheadingMd,
    fontWeight: '600',
    color: '#000',
    marginBottom: spacing[4],
    textAlign: 'right',
  },
  emptyContainer: {
    padding: 32,
    alignItems: 'center',
  },
  emptyText: {
    ...typography.textVariants.bodyMd,
    color: colors.neutral.muted,
    textAlign: 'center',
  },
  quickActions: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
    marginBottom: spacing[4],
  },
  actionButton: {
    flex: 1,
    backgroundColor: '#fff',
    padding: padding: spacing[4],
    borderRadius: 8,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  actionButtonText: {
    ...typography.textVariants.bodyMd,
    fontWeight: '600',
    color: colors.primary.main,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  seeAllText: {
    ...typography.textVariants.bodyMd,
    color: colors.primary.main,
  },
  transactionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: padding: spacing[4],
    borderRadius: 8,
    marginBottom: spacing[2],
  },
  transactionInfo: {
    flex: 1,
  },
  transactionDescription: {
    ...typography.textVariants.bodyMd,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
    textAlign: 'right',
  },
  transactionDate: {
    ...typography.textVariants.caption,
    color: colors.neutral.textSubtle,
    textAlign: 'right',
  },
  transactionAmount: {
    ...typography.textVariants.bodyLg,
    fontWeight: 'bold',
    marginLeft: 12,
  },
  transactionAmountCredit: {
    color: colors.semantic.success,
  },
  transactionAmountDebit: {
    color: colors.semantic.error,
  },
  availableBalance: {
    ...typography.textVariants.caption,
    color: '#fff',
    opacity: 0.8,
    marginTop: 4,
    textAlign: 'right',
  },
});












