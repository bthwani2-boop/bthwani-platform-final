import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { DshStackParamList } from '../../types';
import { useDshStore } from '../../store/dshStore';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { ErrorView } from '../../components/common/ErrorView';
import { CancelOrderModal } from '../../components/dsh/CancelOrderModal';
import { colors } from '../../../lib/tokens';


type NavigationProp = NativeStackNavigationProp<
  DshStackParamList,
  'DshOrderDetails'
>;

export const DshOrderDetailsScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute();
  const { orderId } = route.params as { orderId: string };
  const {
    selectedOrder,
    ordersLoading,
    ordersError,
    fetchOrderDetails,
    cancelOrder,
    fetchCancelReasons,
    cancelReasons,
    cancelReasonsLoading,
  } = useDshStore();
  const [cancelModalVisible, setCancelModalVisible] = useState(false);

  useEffect(() => {
    fetchOrderDetails(orderId);
    fetchCancelReasons();
  }, [orderId, fetchOrderDetails, fetchCancelReasons]);

  const handleCancel = () => {
    if (!cancelReasons.length && !cancelReasonsLoading) {
      Alert.alert('خطأ', 'جاري تحميل أسباب الإلغاء...');
      return;
    }
    setCancelModalVisible(true);
  };

  const handleCancelConfirm = async (reasonId: string, note?: string) => {
    try {
      await cancelOrder(orderId, reasonId, note);
      Alert.alert('نجح', 'تم إلغاء الطلب بنجاح');
      navigation.goBack();
    } catch (error: any) {
      Alert.alert('خطأ', error.message || 'فشل إلغاء الطلب');
      throw error;
    }
  };

  const handleTrack = () => {
    navigation.navigate('DshTracking', { orderId });
  };

  const handleChat = () => {
    navigation.navigate('DshChat', { orderId });
  };

  const handleViewETA = () => {
    navigation.navigate('DshEta', { orderId });
  };

  const handleUpdate = () => {
    navigation.navigate('DshOrderUpdate', { orderId });
  };

  const handleReorder = () => {
    navigation.navigate('DshReorder', { orderId });
  };

  const handleViewReceipt = () => {
    navigation.navigate('DshReceipt', { orderId });
  };

  const handleViewTimeline = () => {
    navigation.navigate('DshTimeline', { orderId });
  };

  const handleViewNotes = () => {
    navigation.navigate('DshNotes', { orderId });
  };

  const handleViewFeedback = () => {
    navigation.navigate('DshFeedback', { orderId });
  };

  if (ordersLoading && !selectedOrder) {
    return <LoadingSpinner />;
  }

  if (ordersError) {
    return (
      <ErrorView
        message={ordersError}
        onRetry={() => fetchOrderDetails(orderId)}
      />
    );
  }

  if (!selectedOrder) {
    return null;
  }

  const canCancel =
    selectedOrder.status === 'pending' ||
    selectedOrder.status === 'quote_received' ||
    selectedOrder.status === 'confirmed';

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>معلومات الطلب</Text>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>رقم الطلب:</Text>
          <Text style={styles.infoValue}>#{selectedOrder.orderNumber}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>المتجر:</Text>
          <Text style={styles.infoValue}>{selectedOrder.partnerNameAr}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>الحالة:</Text>
          <Text style={styles.infoValue}>{selectedOrder.status}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>طريقة الدفع:</Text>
          <Text style={styles.infoValue}>
            {selectedOrder.paymentMethod === 'wallet'
              ? 'المحفظة'
              : selectedOrder.paymentMethod === 'cash'
                ? 'نقدي'
                : 'بطاقة'}
          </Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>المنتجات</Text>
        {selectedOrder.items.map(item => (
          <View key={item.id} style={styles.itemRow}>
            <View style={styles.itemInfo}>
              <Text style={styles.itemName}>{item.productNameAr}</Text>
              <Text style={styles.itemQuantity}>الكمية: {item.quantity}</Text>
            </View>
            <Text style={styles.itemPrice}>
              {item.totalPrice.toFixed(2)} {selectedOrder.currency}
            </Text>
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>الملخص المالي</Text>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>المجموع الفرعي:</Text>
          <Text style={styles.summaryValue}>
            {selectedOrder.subtotal.toFixed(2)} {selectedOrder.currency}
          </Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>رسوم التوصيل:</Text>
          <Text style={styles.summaryValue}>
            {selectedOrder.deliveryFee.toFixed(2)} {selectedOrder.currency}
          </Text>
        </View>
        <View style={[styles.summaryRow, styles.totalRow]}>
          <Text style={styles.totalLabel}>الإجمالي:</Text>
          <Text style={styles.totalValue}>
            {selectedOrder.total.toFixed(2)} {selectedOrder.currency}
          </Text>
        </View>
      </View>

      <View style={styles.actions}>
        {canCancel && (
          <TouchableOpacity
            style={[styles.button, styles.cancelButton]}
            onPress={handleCancel}>
            <Text style={styles.cancelButtonText}>إلغاء الطلب</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={[styles.button, styles.trackButton]}
          onPress={handleTrack}>
          <Text style={styles.trackButtonText}>تتبع الطلب</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, styles.etaButton]}
          onPress={handleViewETA}>
          <Text style={styles.etaButtonText}>الوقت المتوقع</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, styles.chatButton]}
          onPress={handleChat}>
          <Text style={styles.chatButtonText}>الدردشة</Text>
        </TouchableOpacity>
        {canCancel && (
          <TouchableOpacity
            style={[styles.button, styles.updateButton]}
            onPress={handleUpdate}>
            <Text style={styles.updateButtonText}>تعديل الطلب</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={[styles.button, styles.secondaryButton]}
          onPress={handleViewTimeline}>
          <Text style={styles.secondaryButtonText}>الخط الزمني</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, styles.secondaryButton]}
          onPress={handleViewNotes}>
          <Text style={styles.secondaryButtonText}>الملاحظات</Text>
        </TouchableOpacity>
        {selectedOrder.status === 'completed' && (
          <>
            <TouchableOpacity
              style={[styles.button, styles.secondaryButton]}
              onPress={handleViewReceipt}>
              <Text style={styles.secondaryButtonText}>الفاتورة</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, styles.secondaryButton]}
              onPress={handleViewFeedback}>
              <Text style={styles.secondaryButtonText}>التقييم</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, styles.secondaryButton]}
              onPress={handleReorder}>
              <Text style={styles.secondaryButtonText}>إعادة الطلب</Text>
            </TouchableOpacity>
          </>
        )}
      </View>

      <CancelOrderModal
        visible={cancelModalVisible}
        onClose={() => setCancelModalVisible(false)}
        onConfirm={handleCancelConfirm}
        reasons={cancelReasons}
        loading={cancelReasonsLoading}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.neutral.background,
  },
  section: {
    backgroundColor: '#fff',
    padding: padding: spacing[4],
    marginBottom: 12,
  },
  sectionTitle: {
    ...typography.textVariants.subheadingMd,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: spacing[4],
    textAlign: 'right',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  infoLabel: {
    ...typography.textVariants.bodyMd,
    color: colors.neutral.textSubtle,
    textAlign: 'right',
  },
  infoValue: {
    ...typography.textVariants.bodyMd,
    color: '#000',
    fontWeight: '600',
    textAlign: 'right',
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.neutral.background,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    ...typography.textVariants.bodyMd,
    color: '#000',
    marginBottom: 4,
    textAlign: 'right',
  },
  itemQuantity: {
    ...typography.textVariants.caption,
    color: colors.neutral.textSubtle,
    textAlign: 'right',
  },
  itemPrice: {
    ...typography.textVariants.bodyMd,
    fontWeight: '600',
    color: colors.primary.main,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing[2],
  },
  summaryLabel: {
    ...typography.textVariants.bodyMd,
    color: colors.neutral.textSubtle,
    textAlign: 'right',
  },
  summaryValue: {
    ...typography.textVariants.bodyMd,
    color: '#000',
    textAlign: 'right',
  },
  totalRow: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: colors.neutral.surface,
  },
  totalLabel: {
    ...typography.textVariants.bodyLg,
    fontWeight: 'bold',
    color: '#000',
  },
  totalValue: {
    ...typography.textVariants.bodyLg,
    fontWeight: 'bold',
    color: colors.primary.main,
  },
  actions: {
    padding: padding: spacing[4],
  },
  button: {
    padding: padding: spacing[4],
    borderRadius: 8,
    marginBottom: 12,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: colors.semantic.error,
  },
  cancelButtonText: {
    color: '#fff',
    ...typography.textVariants.bodyLg,
    fontWeight: '600',
  },
  trackButton: {
    backgroundColor: colors.primary.main,
  },
  trackButtonText: {
    color: '#fff',
    ...typography.textVariants.bodyLg,
    fontWeight: '600',
  },
  chatButton: {
    backgroundColor: colors.semantic.success,
  },
  chatButtonText: {
    color: '#fff',
    ...typography.textVariants.bodyLg,
    fontWeight: '600',
  },
  etaButton: {
    backgroundColor: colors.semantic.warning,
  },
  etaButtonText: {
    color: '#fff',
    ...typography.textVariants.bodyLg,
    fontWeight: '600',
  },
  updateButton: {
    backgroundColor: colors.accent.purple,
  },
  updateButtonText: {
    color: '#fff',
    ...typography.textVariants.bodyLg,
    fontWeight: '600',
  },
  secondaryButton: {
    backgroundColor: colors.neutral.background,
    borderWidth: 1,
    borderColor: colors.neutral.border,
  },
  secondaryButtonText: {
    color: '#000',
    ...typography.textVariants.bodyLg,
    fontWeight: '600',
  },
});












