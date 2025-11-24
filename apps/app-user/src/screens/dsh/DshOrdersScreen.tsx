import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { DshStackParamList } from '../../types';
import { useDshStore } from '../../store/dshStore';
import { DshOrder } from '../../types/dsh';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { ErrorView } from '../../components/common/ErrorView';
import { EmptyState } from '../../components/common/EmptyState';
import { colors } from '../../../lib/tokens';


type NavigationProp = NativeStackNavigationProp<DshStackParamList, 'DshOrders'>;

export const DshOrdersScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const { orders, ordersLoading, ordersError, fetchOrders, setSelectedOrder } =
    useDshStore();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchOrders();
    setRefreshing(false);
  };

  const handleOrderPress = (order: DshOrder) => {
    setSelectedOrder(order);
    navigation.navigate('DshOrderDetails', { orderId: order.id });
  };

  const getStatusLabel = (status: string): string => {
    const statusMap: Record<string, string> = {
      pending: 'قيد الانتظار',
      quote_requested: 'طلب تسعير',
      quote_received: 'تم التسعير',
      confirmed: 'مؤكد',
      preparing: 'قيد التحضير',
      ready: 'جاهز',
      picked_up: 'تم الاستلام',
      in_transit: 'قيد التوصيل',
      delivered: 'تم التسليم',
      completed: 'مكتمل',
      cancelled: 'ملغي',
      rejected: 'مرفوض',
    };
    return statusMap[status] || status;
  };

  const getStatusColor = (status: string): string => {
    const colorMap: Record<string, string> = {
      pending: colors.semantic.warning,
      confirmed: colors.primary.main,
      preparing: colors.primary.main,
      ready: colors.primary.main,
      in_transit: colors.primary.main,
      delivered: colors.semantic.success,
      completed: colors.semantic.success,
      cancelled: colors.semantic.error,
      rejected: colors.semantic.error,
    };
    return colorMap[status] || colors.neutral.textSubtle;
  };

  const renderOrderItem = ({ item }: { item: DshOrder }) => (
    <TouchableOpacity
      style={styles.orderCard}
      onPress={() => handleOrderPress(item)}>
      <View style={styles.orderHeader}>
        <Text style={styles.orderNumber}>#{item.orderNumber}</Text>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: getStatusColor(item.status) },
          ]}>
          <Text style={styles.statusText}>{getStatusLabel(item.status)}</Text>
        </View>
      </View>
      <Text style={styles.partnerName}>{item.partnerNameAr}</Text>
      <View style={styles.orderFooter}>
        <Text style={styles.itemCount}>
          {item.items.length} {item.items.length === 1 ? 'منتج' : 'منتجات'}
        </Text>
        <Text style={styles.totalPrice}>
          {item.total.toFixed(2)} {item.currency}
        </Text>
      </View>
      <Text style={styles.orderDate}>
        {new Date(item.createdAt).toLocaleDateString('ar-YE', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        })}
      </Text>
    </TouchableOpacity>
  );

  if (ordersLoading && orders.length === 0) {
    return <LoadingSpinner />;
  }

  if (ordersError) {
    return <ErrorView message={ordersError} onRetry={() => fetchOrders()} />;
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={orders}
        renderItem={renderOrderItem}
        keyExtractor={item => item.id}
        contentContainerStyle={
          orders.length === 0 ? styles.emptyContainer : styles.listContainer
        }
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        ListEmptyComponent={
          <EmptyState
            title="لا توجد طلبات"
            message="ابدأ بالتسوق لعرض طلباتك هنا"
          />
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
  emptyContainer: {
    flex: 1,
  },
  orderCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: padding: spacing[4],
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing[2],
  },
  orderNumber: {
    ...typography.textVariants.bodyLg,
    fontWeight: 'bold',
    color: '#000',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: '#fff',
    ...typography.textVariants.caption,
    fontWeight: '600',
  },
  partnerName: {
    ...typography.textVariants.bodyMd,
    color: colors.neutral.textSubtle,
    marginBottom: 12,
    textAlign: 'right',
  },
  orderFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing[2],
  },
  itemCount: {
    ...typography.textVariants.bodyMd,
    color: colors.neutral.muted,
  },
  totalPrice: {
    ...typography.textVariants.bodyLg,
    fontWeight: 'bold',
    color: colors.primary.main,
  },
  orderDate: {
    ...typography.textVariants.caption,
    color: colors.neutral.muted,
    textAlign: 'right',
  },
});












