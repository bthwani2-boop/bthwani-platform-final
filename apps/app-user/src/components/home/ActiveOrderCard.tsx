import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { useDshStore } from '../../store/dshStore';
import { DshOrder, OrderStatus } from '../../types/dsh';

/**
 * ActiveOrderCard - عرض الطلبات النشطة مع Progress Bar
 * يظهر فقط إذا كان لدى المستخدم طلب نشط
 */
export const ActiveOrderCard: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<any>();
  const { orders, fetchOrders } = useDshStore();
  const [progressAnim] = useState(new Animated.Value(0));

  // فلترة الطلبات النشطة فقط
  const activeOrders = orders.filter((order) =>
    ['pending', 'confirmed', 'preparing', 'ready', 'picked_up', 'in_transit'].includes(order.status)
  );

  useEffect(() => {
    // تحديث الطلبات عند تحميل المكون
    fetchOrders();
  }, []);

  useEffect(() => {
    // تحريك Progress Bar
    if (activeOrders.length > 0) {
      const progress = getProgressPercentage(activeOrders[0].status);
      Animated.timing(progressAnim, {
        toValue: progress,
        duration: 500,
        useNativeDriver: false,
      }).start();
    }
  }, [activeOrders]);

  // لا نعرض الكارد إذا لم يكن هناك طلبات نشطة
  if (activeOrders.length === 0) {
    return null;
  }

  const activeOrder = activeOrders[0]; // نعرض أحدث طلب نشط

  const handleTrackOrder = () => {
    navigation.navigate('Dsh', {
      screen: 'DshTracking',
      params: { orderId: activeOrder.id },
    });
  };

  const getStatusInfo = (status: OrderStatus): { label: string; color: string; icon: string } => {
    const statusMap: Record<OrderStatus, { label: string; color: string; icon: string }> = {
      pending: { label: 'قيد الانتظار', color: '#F59E0B', icon: '⏳' },
      quote_requested: { label: 'طلب تسعير', color: '#F59E0B', icon: '📋' },
      quote_received: { label: 'تم التسعير', color: '#3B82F6', icon: '✓' },
      confirmed: { label: 'تم التأكيد', color: '#10B981', icon: '✓' },
      preparing: { label: 'قيد التحضير', color: '#0066CC', icon: '👨‍🍳' },
      ready: { label: 'جاهز للاستلام', color: '#10B981', icon: '✅' },
      picked_up: { label: 'تم الاستلام', color: '#0066CC', icon: '📦' },
      in_transit: { label: 'في الطريق إليك', color: '#0066CC', icon: '🚚' },
      delivered: { label: 'تم التسليم', color: '#10B981', icon: '✅' },
      completed: { label: 'مكتمل', color: '#10B981', icon: '✅' },
      cancelled: { label: 'ملغي', color: '#EF4444', icon: '❌' },
      rejected: { label: 'مرفوض', color: '#EF4444', icon: '❌' },
    };
    return statusMap[status] || { label: status, color: '#6B7280', icon: '📋' };
  };

  const getProgressPercentage = (status: OrderStatus): number => {
    const progressMap: Record<string, number> = {
      pending: 10,
      quote_requested: 15,
      quote_received: 20,
      confirmed: 30,
      preparing: 50,
      ready: 65,
      picked_up: 75,
      in_transit: 85,
      delivered: 100,
      completed: 100,
    };
    return progressMap[status] || 0;
  };

  const getEstimatedTime = (): string => {
    // حساب الوقت المتبقي التقريبي
    const status = activeOrder.status;
    const timeMap: Record<string, string> = {
      pending: '30-40',
      confirmed: '25-35',
      preparing: '20-30',
      ready: '15-25',
      picked_up: '10-20',
      in_transit: '5-15',
    };
    return timeMap[status] || '15-25';
  };

  const statusInfo = getStatusInfo(activeOrder.status);
  const progress = getProgressPercentage(activeOrder.status);

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.card}
        onPress={handleTrackOrder}
        activeOpacity={0.9}>
        
        {/* Status Badge */}
        <View style={[styles.statusBadge, { backgroundColor: statusInfo.color }]}>
          <Text style={styles.statusIcon}>{statusInfo.icon}</Text>
          <Text style={styles.statusText}>{statusInfo.label}</Text>
        </View>

        {/* Order Info */}
        <View style={styles.orderInfo}>
          <Text style={styles.storeName}>
            {activeOrder.partnerNameAr || activeOrder.partnerName}
          </Text>
          <Text style={styles.orderDetails}>
            {activeOrder.items?.length || 0} {activeOrder.items?.length === 1 ? 'صنف' : 'أصناف'} • {getEstimatedTime()} {t('home.minutesRemaining')}
          </Text>
        </View>

        {/* Progress Bar */}
        <View style={styles.progressContainer}>
          <View style={styles.progressBackground}>
            <Animated.View
              style={[
                styles.progressFill,
                {
                  width: progressAnim.interpolate({
                    inputRange: [0, 100],
                    outputRange: ['0%', '100%'],
                  }),
                  backgroundColor: statusInfo.color,
                },
              ]}
            />
          </View>
          <Text style={styles.progressText}>{progress}%</Text>
        </View>

        {/* Track Button */}
        <View style={styles.trackButton}>
          <Text style={styles.trackButtonText}>{t('home.trackOrder')}</Text>
          <Text style={styles.trackButtonIcon}>←</Text>
        </View>
      </TouchableOpacity>

      {/* Show count if more than one active order */}
      {activeOrders.length > 1 && (
        <Text style={styles.moreOrders}>
          +{activeOrders.length - 1} {t('home.moreActiveOrders')}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 12,
  },
  statusIcon: {
    fontSize: 12,
    marginLeft: 6,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  orderInfo: {
    marginBottom: 12,
  },
  storeName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    textAlign: 'right',
    marginBottom: 4,
  },
  orderDetails: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'right',
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  progressBackground: {
    flex: 1,
    height: 8,
    backgroundColor: '#E5E7EB',
    borderRadius: 4,
    overflow: 'hidden',
    marginLeft: 12,
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
    minWidth: 35,
    textAlign: 'left',
  },
  trackButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F3F4F6',
    paddingVertical: 12,
    borderRadius: 12,
  },
  trackButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0066CC',
    marginLeft: 8,
  },
  trackButtonIcon: {
    fontSize: 16,
    color: '#0066CC',
  },
  moreOrders: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 8,
  },
});

export default ActiveOrderCard;

