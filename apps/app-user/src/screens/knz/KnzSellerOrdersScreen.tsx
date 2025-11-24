import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Image,
  RefreshControl,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useKnzStore } from '../../store/knzStore';
import { KnzOrder } from '../../types/knz';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { ErrorView } from '../../components/common/ErrorView';
import { EmptyState } from '../../components/common/EmptyState';
import { colors } from '../../../lib/tokens';


export const KnzSellerOrdersScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { sellerOrders, ordersLoading, ordersError, fetchSellerOrders } =
    useKnzStore();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchSellerOrders();
  }, [fetchSellerOrders]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchSellerOrders();
    setRefreshing(false);
  };

  const getStatusText = (status: string): string => {
    const statusMap: Record<string, string> = {
      pending: 'قيد الانتظار',
      confirmed: 'مؤكد',
      paid: 'مدفوع',
      shipped: 'شُحن',
      delivered: 'تم التسليم',
      completed: 'مكتمل',
      cancelled: 'ملغى',
      disputed: 'نزاع',
    };
    return statusMap[status] || status;
  };

  const renderOrderItem = ({ item }: { item: KnzOrder }) => (
    <TouchableOpacity style={styles.orderCard}>
      {item.listingImage ? (
        <Image
          source={{ uri: item.listingImage }}
          style={styles.orderImage}
          resizeMode="cover"
        />
      ) : (
        <View style={styles.orderImagePlaceholder}>
          <Text style={styles.orderImageText}>صورة</Text>
        </View>
      )}
      <View style={styles.orderInfo}>
        <Text style={styles.orderTitle} numberOfLines={2}>
          {item.listingTitleAr}
        </Text>
        <Text style={styles.orderNumber}>طلب #{item.orderNumber}</Text>
        <Text style={styles.buyerName}>المشتري: {item.buyerName}</Text>
        <View style={styles.orderFooter}>
          <Text style={styles.orderPrice}>
            {item.total.toFixed(2)} {item.currency}
          </Text>
          <View
            style={[
              styles.statusBadge,
              item.status === 'completed' && styles.statusBadgeSuccess,
              item.status === 'cancelled' && styles.statusBadgeError,
            ]}>
            <Text
              style={[
                styles.statusText,
                item.status === 'completed' && styles.statusTextSuccess,
                item.status === 'cancelled' && styles.statusTextError,
              ]}>
              {getStatusText(item.status)}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  if (ordersLoading && sellerOrders.length === 0) {
    return <LoadingSpinner message="جاري تحميل طلبات البيع..." />;
  }

  if (ordersError && sellerOrders.length === 0) {
    return <ErrorView message={ordersError} onRetry={fetchSellerOrders} />;
  }

  if (sellerOrders.length === 0) {
    return (
      <View style={styles.container}>
        <EmptyState title="لا توجد طلبات بيع" message="لم تتلق أي طلبات بعد" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={sellerOrders}
        renderItem={renderOrderItem}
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
  orderCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: padding: spacing[4],
    marginBottom: 12,
    flexDirection: 'row',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  orderImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
    marginLeft: 12,
  },
  orderImagePlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 8,
    backgroundColor: colors.primary.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
  },
  orderImageText: {
    ...typography.textVariants.caption,
    color: colors.neutral.textSubtle,
  },
  orderInfo: {
    flex: 1,
  },
  orderTitle: {
    ...typography.textVariants.bodyMd,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
    textAlign: 'right',
  },
  orderNumber: {
    ...typography.textVariants.caption,
    color: colors.neutral.textSubtle,
    marginBottom: 4,
    textAlign: 'right',
  },
  buyerName: {
    ...typography.textVariants.caption,
    color: colors.neutral.textSubtle,
    marginBottom: spacing[2],
    textAlign: 'right',
  },
  orderFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  orderPrice: {
    ...typography.textVariants.bodyLg,
    fontWeight: 'bold',
    color: colors.primary.main,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    backgroundColor: colors.neutral.surface,
  },
  statusBadgeSuccess: {
    backgroundColor: colors.semantic.successSurface,
  },
  statusBadgeError: {
    backgroundColor: colors.semantic.errorSurface,
  },
  statusText: {
    ...typography.textVariants.caption,
    color: colors.neutral.textSubtle,
    fontWeight: '600',
  },
  statusTextSuccess: {
    color: colors.semantic.success,
  },
  statusTextError: {
    color: colors.semantic.error,
  },
});












