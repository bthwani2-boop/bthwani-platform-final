import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useDshStore } from '../../store/dshStore';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { colors } from '../../../lib/tokens';


export const DshCheckoutScreen: React.FC = () => {
  const navigation = useNavigation();
  const { currentQuote, quoteLoading, createQuote, createOrder } =
    useDshStore();
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  const handleCheckout = async () => {
    if (!currentQuote) {
      Alert.alert('خطأ', 'الرجاء طلب تسعير أولاً');
      return;
    }

    setCheckoutLoading(true);
    try {
      // TODO: Get actual checkout data from form
      const orderRequest = {
        partnerId: 'partner-id', // TODO: Get from context
        items: [], // TODO: Get from cart
        channel: 'platform' as const,
        paymentMethod: 'wallet' as const,
      };

      const order = await createOrder(orderRequest);
      Alert.alert('نجح', 'تم إنشاء الطلب بنجاح');
      navigation.goBack();
    } catch (error: any) {
      Alert.alert('خطأ', error.message || 'فشل إنشاء الطلب');
    } finally {
      setCheckoutLoading(false);
    }
  };

  if (quoteLoading) {
    return <LoadingSpinner />;
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>ملخص الطلب</Text>
        {currentQuote ? (
          <>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>المجموع الفرعي:</Text>
              <Text style={styles.summaryValue}>
                {currentQuote.itemsFee.toFixed(2)} {currentQuote.currency}
              </Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>رسوم التوصيل:</Text>
              <Text style={styles.summaryValue}>
                {currentQuote.deliveryFee.toFixed(2)} {currentQuote.currency}
              </Text>
            </View>
            <View style={[styles.summaryRow, styles.totalRow]}>
              <Text style={styles.totalLabel}>الإجمالي:</Text>
              <Text style={styles.totalValue}>
                {currentQuote.total.toFixed(2)} {currentQuote.currency}
              </Text>
            </View>
            {currentQuote.estimatedDeliveryTime && (
              <Text style={styles.deliveryTime}>
                الوقت المتوقع للتوصيل: {currentQuote.estimatedDeliveryTime}{' '}
                دقيقة
              </Text>
            )}
          </>
        ) : (
          <Text style={styles.noQuoteText}>الرجاء طلب تسعير أولاً</Text>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>طريقة الدفع</Text>
        <TouchableOpacity style={styles.paymentMethod}>
          <Text style={styles.paymentMethodText}>المحفظة</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={[
            styles.checkoutButton,
            (!currentQuote || checkoutLoading) && styles.buttonDisabled,
          ]}
          onPress={handleCheckout}
          disabled={!currentQuote || checkoutLoading}>
          {checkoutLoading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.checkoutButtonText}>إتمام الطلب</Text>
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
  deliveryTime: {
    ...typography.textVariants.bodyMd,
    color: colors.neutral.textSubtle,
    marginTop: 12,
    textAlign: 'right',
  },
  noQuoteText: {
    ...typography.textVariants.bodyMd,
    color: colors.neutral.muted,
    textAlign: 'center',
    padding: padding: spacing[4],
  },
  paymentMethod: {
    padding: padding: spacing[4],
    backgroundColor: colors.neutral.backgroundAlt,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.neutral.border,
  },
  paymentMethodText: {
    ...typography.textVariants.bodyLg,
    color: '#000',
    textAlign: 'right',
  },
  actions: {
    padding: padding: spacing[4],
  },
  checkoutButton: {
    backgroundColor: colors.primary.main,
    padding: padding: spacing[4],
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  checkoutButtonText: {
    color: '#fff',
    ...typography.textVariants.bodyLg,
    fontWeight: '600',
  },
});












