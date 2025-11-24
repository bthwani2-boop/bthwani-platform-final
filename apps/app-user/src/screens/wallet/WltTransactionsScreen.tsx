import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, RefreshControl } from 'react-native';
import { useWltStore } from '../../store/wltStore';
import { WalletTransaction } from '../../types/wlt';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { ErrorView } from '../../components/common/ErrorView';
import { EmptyState } from '../../components/common/EmptyState';
import { colors } from '../../../lib/tokens';


export const WltTransactionsScreen: React.FC = () => {
  const {
    transactions,
    transactionsLoading,
    transactionsError,
    fetchTransactions,
  } = useWltStore();
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);

  useEffect(() => {
    fetchTransactions(1);
  }, [fetchTransactions]);

  const handleRefresh = async () => {
    setPage(1);
    setRefreshing(true);
    await fetchTransactions(1);
    setRefreshing(false);
  };

  const handleLoadMore = () => {
    if (!transactionsLoading && transactions.length > 0) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchTransactions(nextPage);
    }
  };

  const renderTransaction = ({ item }: { item: WalletTransaction }) => (
    <View style={styles.transactionCard}>
      <View style={styles.transactionInfo}>
        <Text style={styles.transactionDescription}>{item.descriptionAr}</Text>
        <Text style={styles.transactionDate}>
          {new Date(item.createdAt).toLocaleString('ar-YE')}
        </Text>
        {item.reference && (
          <Text style={styles.transactionReference}>
            المرجع: {item.reference}
          </Text>
        )}
      </View>
      <View style={styles.transactionAmountContainer}>
        <Text
          style={[
            styles.transactionAmount,
            item.type === 'credit'
              ? styles.transactionAmountCredit
              : styles.transactionAmountDebit,
          ]}>
          {item.type === 'credit' ? '+' : '-'}
          {item.amount.toFixed(2)} {item.currency}
        </Text>
        <View
          style={[
            styles.statusBadge,
            item.status === 'completed' && styles.statusBadgeCompleted,
            item.status === 'pending' && styles.statusBadgePending,
            item.status === 'failed' && styles.statusBadgeFailed,
          ]}>
          <Text
            style={[
              styles.statusText,
              item.status === 'completed' && styles.statusTextCompleted,
              item.status === 'pending' && styles.statusTextPending,
              item.status === 'failed' && styles.statusTextFailed,
            ]}>
            {item.status === 'completed'
              ? 'مكتمل'
              : item.status === 'pending'
                ? 'قيد المعالجة'
                : item.status === 'failed'
                  ? 'فشل'
                  : 'ملغى'}
          </Text>
        </View>
      </View>
    </View>
  );

  if (transactionsLoading && transactions.length === 0) {
    return <LoadingSpinner message="جاري تحميل الحركات..." />;
  }

  if (transactionsError && transactions.length === 0) {
    return (
      <ErrorView
        message={transactionsError}
        onRetry={() => fetchTransactions(1)}
      />
    );
  }

  if (transactions.length === 0) {
    return (
      <View style={styles.container}>
        <EmptyState
          title="لا توجد حركات"
          message="لم يتم إجراء أي حركات مالية بعد"
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={transactions}
        renderItem={renderTransaction}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.neutral.background,
  },
  listContainer: {
    padding: padding: spacing[4],
  },
  transactionCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: padding: spacing[4],
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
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
    marginBottom: 4,
    textAlign: 'right',
  },
  transactionReference: {
    ...typography.textVariants.captionXs,
    color: colors.neutral.muted,
    textAlign: 'right',
  },
  transactionAmountContainer: {
    alignItems: 'flex-end',
    marginLeft: 12,
  },
  transactionAmount: {
    ...typography.textVariants.bodyLg,
    fontWeight: 'bold',
    marginBottom: spacing[2],
  },
  transactionAmountCredit: {
    color: colors.semantic.success,
  },
  transactionAmountDebit: {
    color: colors.semantic.error,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    backgroundColor: colors.neutral.surface,
  },
  statusBadgeCompleted: {
    backgroundColor: colors.semantic.successSurface,
  },
  statusBadgePending: {
    backgroundColor: colors.semantic.warningSurface,
  },
  statusBadgeFailed: {
    backgroundColor: colors.semantic.errorSurface,
  },
  statusText: {
    ...typography.textVariants.micro,
    fontWeight: '600',
    color: colors.neutral.textSubtle,
  },
  statusTextCompleted: {
    color: colors.semantic.success,
  },
  statusTextPending: {
    color: colors.semantic.warning,
  },
  statusTextFailed: {
    color: colors.semantic.error,
  },
});












