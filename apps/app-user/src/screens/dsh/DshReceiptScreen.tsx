import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Share,
} from 'react-native';
import { useRoute } from '@react-navigation/native';
import { useDshStore } from '../../store/dshStore';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { ErrorView } from '../../components/common/ErrorView';
import { colors } from '../../../lib/tokens';


export const DshReceiptScreen: React.FC = () => {
  const route = useRoute();
  const { orderId } = route.params as { orderId: string };
  const { selectedOrder, fetchOrderDetails, ordersLoading, ordersError } =
    useDshStore();
  const [receipt, setReceipt] = useState<any>(null);

  useEffect(() => {
    if (!selectedOrder || selectedOrder.id !== orderId) {
      fetchOrderDetails(orderId);
    }
    // TODO: Fetch receipt from API when endpoint is ready
    // For now, use order details
  }, [orderId, selectedOrder, fetchOrderDetails]);

  const handleShare = async () => {
    if (!selectedOrder) {
      return;
    }

    try {
      const receiptText =
        `فاتورة طلب #${selectedOrder.orderNumber}\n` +
        `المتجر: ${selectedOrder.partnerNameAr}\n` +
        `المجموع: ${selectedOrder.total.toFixed(2)} ${selectedOrder.currency}\n` +
        `التاريخ: ${new Date(selectedOrder.createdAt).toLocaleDateString('ar-YE')}`;

      await Share.share({
        message: receiptText,
        title: 'فاتورة الطلب',
      });
    } catch (error: any) {
      Alert.alert('خطأ', 'فشل مشاركة الفاتورة');
    }
  };

  const formatDateTime = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleString('ar-YE', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (ordersLoading && !selectedOrder) {
    return <LoadingSpinner message="جاري تحميل الفاتورة..." />;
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
      <View style={styles.receipt}>
        <View style={styles.header}>
          <Text style={styles.receiptTitle}>فاتورة الطلب</Text>
          <Text style={styles.receiptNumber}>#{selectedOrder.orderNumber}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>معلومات الطلب</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>التاريخ:</Text>
            <Text style={styles.infoValue}>
              {formatDateTime(selectedOrder.createdAt)}
            </Text>
          </View>
          {selectedOrder.deliveredAt && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>تاريخ التسليم:</Text>
              <Text style={styles.infoValue}>
                {formatDateTime(selectedOrder.deliveredAt)}
              </Text>
            </View>
          )}
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>الحالة:</Text>
            <Text style={styles.infoValue}>{selectedOrder.status}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>المتجر</Text>
          <Text style={styles.partnerName}>{selectedOrder.partnerNameAr}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>المنتجات</Text>
          {selectedOrder.items.map((item, index) => (
            <View key={item.id} style={styles.itemRow}>
              <View style={styles.itemInfo}>
                <Text style={styles.itemName}>{item.productNameAr}</Text>
                <Text style={styles.itemQuantity}>
                  {item.quantity} × {item.unitPrice.toFixed(2)}{' '}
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

        {selectedOrder.deliveryAddress && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>عنوان التوصيل</Text>
            <Text style={styles.addressText}>
              {selectedOrder.deliveryAddress.address}
            </Text>
            <Text style={styles.cityText}>
              {selectedOrder.deliveryAddress.city}
            </Text>
          </View>
        )}

        <View style={styles.footer}>
          <Text style={styles.footerText}>شكراً لاستخدامك بثواني</Text>
        </View>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity style={styles.shareButton} onPress={handleShare}>
          <Text style={styles.shareButtonText}>مشاركة الفاتورة</Text>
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
  receipt: {
    backgroundColor: '#fff',
    padding: padding: spacing[4],
    padding: padding: spacing[6],
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing[6],
    paddingBottom: 16,
    borderBottomWidth: 2,
    borderBottomColor: colors.primary.main,
  },
  receiptTitle: {
    ...typography.textVariants.headingMd,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: spacing[2],
  },
  receiptNumber: {
    ...typography.textVariants.subheadingMd,
    color: colors.neutral.textSubtle,
  },
  section: {
    marginBottom: spacing[6],
  },
  sectionTitle: {
    ...typography.textVariants.bodyLg,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 12,
    textAlign: 'right',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing[2],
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
  partnerName: {
    ...typography.textVariants.bodyLg,
    color: '#000',
    fontWeight: '600',
    textAlign: 'right',
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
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
  itemTotal: {
    ...typography.textVariants.bodyMd,
    fontWeight: '600',
    color: '#000',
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
    borderTopWidth: 2,
    borderTopColor: colors.primary.main,
  },
  totalLabel: {
    ...typography.textVariants.subheadingMd,
    fontWeight: 'bold',
    color: '#000',
  },
  totalValue: {
    ...typography.textVariants.subheadingMd,
    fontWeight: 'bold',
    color: colors.primary.main,
  },
  addressText: {
    ...typography.textVariants.bodyMd,
    color: '#000',
    textAlign: 'right',
    marginBottom: 4,
  },
  cityText: {
    ...typography.textVariants.bodyMd,
    color: colors.neutral.textSubtle,
    textAlign: 'right',
  },
  footer: {
    alignItems: 'center',
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: colors.neutral.surface,
  },
  footerText: {
    ...typography.textVariants.bodyMd,
    color: colors.neutral.textSubtle,
    fontStyle: 'italic',
  },
  actions: {
    padding: padding: spacing[4],
    paddingBottom: 32,
  },
  shareButton: {
    backgroundColor: colors.primary.main,
    padding: padding: spacing[4],
    borderRadius: 8,
    alignItems: 'center',
  },
  shareButtonText: {
    color: '#fff',
    ...typography.textVariants.bodyLg,
    fontWeight: '600',
  },
});












