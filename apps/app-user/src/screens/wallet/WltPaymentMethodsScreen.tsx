import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  RefreshControl,
} from 'react-native';
import { useWltStore } from '../../store/wltStore';
import { PaymentMethod } from '../../types/wlt';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import { colors } from '../../../lib/tokens';


export const WltPaymentMethodsScreen: React.FC = () => {
  const {
    paymentMethods,
    paymentMethodsLoading,
    fetchPaymentMethods,
    removePaymentMethod,
    setDefaultPaymentMethod,
  } = useWltStore();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchPaymentMethods();
  }, [fetchPaymentMethods]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchPaymentMethods();
    setRefreshing(false);
  };

  const handleSetDefault = async (methodId: string) => {
    try {
      await setDefaultPaymentMethod(methodId);
      Alert.alert('نجح', 'تم تعيين طريقة الدفع الافتراضية');
    } catch (error: any) {
      Alert.alert('خطأ', error.message || 'فشل تعيين طريقة الدفع الافتراضية');
    }
  };

  const handleRemove = (method: PaymentMethod) => {
    Alert.alert('حذف طريقة الدفع', `هل تريد حذف ${method.nameAr}؟`, [
      { text: 'إلغاء', style: 'cancel' },
      {
        text: 'حذف',
        style: 'destructive',
        onPress: async () => {
          try {
            await removePaymentMethod(method.id);
            Alert.alert('نجح', 'تم حذف طريقة الدفع');
          } catch (error: any) {
            Alert.alert('خطأ', error.message || 'فشل حذف طريقة الدفع');
          }
        },
      },
    ]);
  };

  const getMethodIcon = (type: string): string => {
    switch (type) {
      case 'card':
        return '💳';
      case 'bank_account':
        return '🏦';
      case 'wallet':
        return '💰';
      default:
        return '💵';
    }
  };

  const renderMethod = ({ item }: { item: PaymentMethod }) => (
    <View style={styles.methodCard}>
      <View style={styles.methodInfo}>
        <Text style={styles.methodIcon}>{getMethodIcon(item.type)}</Text>
        <View style={styles.methodDetails}>
          <Text style={styles.methodName}>{item.nameAr}</Text>
          {item.last4 && (
            <Text style={styles.methodLast4}>**** {item.last4}</Text>
          )}
          {item.brand && <Text style={styles.methodBrand}>{item.brand}</Text>}
        </View>
      </View>
      <View style={styles.methodActions}>
        {!item.isDefault && (
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => handleSetDefault(item.id)}>
            <Text style={styles.actionButtonText}>افتراضي</Text>
          </TouchableOpacity>
        )}
        {item.isDefault && (
          <View style={styles.defaultBadge}>
            <Text style={styles.defaultBadgeText}>افتراضي</Text>
          </View>
        )}
        <TouchableOpacity
          style={[styles.actionButton, styles.removeButton]}
          onPress={() => handleRemove(item)}>
          <Text style={styles.removeButtonText}>حذف</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (paymentMethodsLoading && paymentMethods.length === 0) {
    return <LoadingSpinner message="جاري تحميل طرق الدفع..." />;
  }

  if (paymentMethods.length === 0) {
    return (
      <View style={styles.container}>
        <EmptyState title="لا توجد طرق دفع" message="أضف طريقة دفع للبدء" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={paymentMethods}
        renderItem={renderMethod}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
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
  methodCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: padding: spacing[4],
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  methodInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  methodIcon: {
    ...typography.textVariants.displayLg,
    marginLeft: 12,
  },
  methodDetails: {
    flex: 1,
  },
  methodName: {
    ...typography.textVariants.bodyMd,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
    textAlign: 'right',
  },
  methodLast4: {
    ...typography.textVariants.caption,
    color: colors.neutral.textSubtle,
    textAlign: 'right',
  },
  methodBrand: {
    ...typography.textVariants.captionXs,
    color: colors.neutral.muted,
    textAlign: 'right',
  },
  methodActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: colors.neutral.surface,
  },
  actionButtonText: {
    ...typography.textVariants.caption,
    color: colors.primary.main,
    fontWeight: '600',
  },
  removeButton: {
    backgroundColor: colors.semantic.errorSurface,
  },
  removeButtonText: {
    color: colors.semantic.error,
  },
  defaultBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: colors.semantic.successSurface,
  },
  defaultBadgeText: {
    ...typography.textVariants.caption,
    color: colors.semantic.success,
    fontWeight: '600',
  },
});












