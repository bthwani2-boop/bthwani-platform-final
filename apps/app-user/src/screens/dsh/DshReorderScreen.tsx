import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useDshStore } from '../../store/dshStore';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { ErrorView } from '../../components/common/ErrorView';
import { colors } from '../../../lib/tokens';


export const DshReorderScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { orderId } = route.params as { orderId: string };
  const {
    selectedOrder,
    fetchOrderDetails,
    reorder,
    ordersLoading,
    ordersError,
  } = useDshStore();
  const [reordering, setReordering] = useState(false);

  useEffect(() => {
    if (!selectedOrder || selectedOrder.id !== orderId) {
      fetchOrderDetails(orderId);
    }
  }, [orderId, selectedOrder, fetchOrderDetails]);

  const handleReorder = async () => {
    if (!selectedOrder) {
      return;
    }

    Alert.alert(
      'إعادة الطلب',
      `هل تريد إعادة طلب #${selectedOrder.orderNumber}؟`,
      [
        { text: 'إلغاء', style: 'cancel' },
        {
          text: 'نعم',
          onPress: async () => {
            setReordering(true);
            try {
              const newOrder = await reorder(orderId);
              Alert.alert('نجح', `تم إنشاء طلب جديد #${newOrder.orderNumber}`, [
                {
                  text: 'حسناً',
                  onPress: () => {
                    (navigation as any).navigate('Dsh', {
                      screen: 'DshOrderDetails',
                      params: { orderId: newOrder.id },
                    });
                  },
                },
              ]);
            } catch (error: any) {
              Alert.alert('خطأ', error.message || 'فشل إعادة الطلب');
            } finally {
              setReordering(false);
            }
          },
        },
      ],
    );
  };

  if (ordersLoading && !selectedOrder) {
    return <LoadingSpinner message="جاري التحميل..." />;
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

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>إعادة الطلب</Text>
        <Text style={styles.orderNumber}>طلب #{selectedOrder.orderNumber}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>المنتجات</Text>
        {selectedOrder.items.map(item => (
          <View key={item.id} style={styles.itemRow}>
            <View style={styles.itemInfo}>
              <Text style={styles.itemName}>{item.productNameAr}</Text>
              <Text style={styles.itemQuantity}>
                الكمية: {item.quantity} × {item.unitPrice.toFixed(2)}{' '}
                {selectedOrder.currency}
              </Text>
            </View>
            <Text style={styles.itemTotal}>
              {item.totalPrice.toFixed(2)} {selectedOrder.currency}
            </Text>
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>الملخص</Text>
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

      <View style={styles.infoSection}>
        <Text style={styles.infoTitle}>ملاحظة:</Text>
        <Text style={styles.infoText}>
          سيتم إنشاء طلب جديد بنفس المنتجات. قد تختلف الأسعار والرسوم حسب
          التوقيت الحالي.
        </Text>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={[
            styles.reorderButton,
            reordering && styles.reorderButtonDisabled,
          ]}
          onPress={handleReorder}
          disabled={reordering}>
          {reordering ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.reorderButtonText}>إعادة الطلب</Text>
          )}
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
  section: {
    backgroundColor: '#fff',
    padding: 16,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 16,
    textAlign: 'right',
  },
  orderNumber: {
    fontSize: 14,
    color: colors.neutral.textSubtle,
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
    fontSize: 14,
    color: '#000',
    marginBottom: 4,
    textAlign: 'right',
  },
  itemQuantity: {
    fontSize: 12,
    color: colors.neutral.textSubtle,
    textAlign: 'right',
  },
  itemTotal: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 14,
    color: colors.neutral.textSubtle,
    textAlign: 'right',
  },
  summaryValue: {
    fontSize: 14,
    color: '#000',
    textAlign: 'right',
  },
  totalRow: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 2,
    borderTopColor: colors.primary.main,
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
  },
  totalValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.primary.main,
  },
  infoSection: {
    backgroundColor: colors.primary.surface,
    padding: 16,
    margin: 16,
    borderRadius: 8,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.primary.main,
    marginBottom: 8,
    textAlign: 'right',
  },
  infoText: {
    ...typography.textVariants.bodySm,
    color: colors.neutral.text,
    lineHeight: 20,
    textAlign: 'right',
  },
  actions: {
    padding: 16,
    paddingBottom: 32,
  },
  reorderButton: {
    backgroundColor: colors.primary.main,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  reorderButtonDisabled: {
    opacity: 0.6,
  },
  reorderButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});












