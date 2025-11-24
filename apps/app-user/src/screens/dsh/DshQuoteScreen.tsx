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
import { useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useDshStore } from '../../store/dshStore';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { ErrorView } from '../../components/common/ErrorView';
import { CreateQuoteRequest } from '../../types/dsh';
import { DshStackParamList } from '../../types';
import { colors } from '../../../lib/tokens';


type DshQuoteScreenProps = NativeStackScreenProps<
  DshStackParamList,
  'DshQuote'
>;

export const DshQuoteScreen: React.FC<DshQuoteScreenProps> = ({ route }) => {
  const navigation = useNavigation();
  const {
    currentQuote,
    quoteLoading,
    quoteError,
    createQuote,
    fetchSlots,
    slots,
    slotsLoading,
  } = useDshStore();

  const params = route.params || {};
  const [selectedSlotId, setSelectedSlotId] = useState<string | undefined>();

  React.useEffect(() => {
    if (params.partnerId) {
      fetchSlots();
      handleRequestQuote();
    }
  }, [params.partnerId]);

  const handleRequestQuote = async () => {
    if (!params.partnerId || !params.items || params.items.length === 0) {
      Alert.alert('خطأ', 'الرجاء اختيار المنتجات أولاً');
      return;
    }

    try {
      const quoteRequest: CreateQuoteRequest = {
        partnerId: params.partnerId,
        items: params.items,
        deliveryAddressId: params.deliveryAddressId,
        channel: params.channel || 'platform',
        slotId: selectedSlotId,
      };

      await createQuote(quoteRequest);
    } catch (error: any) {
      Alert.alert('خطأ', error.message || 'فشل حساب التسعير');
    }
  };

  const handleProceedToCheckout = () => {
    if (!currentQuote) {
      Alert.alert('خطأ', 'الرجاء طلب تسعير أولاً');
      return;
    }

    // Navigate to checkout with quote data
    navigation.navigate('DshCheckout' as never);
  };

  const formatTime = (timeString: string): string => {
    const date = new Date(timeString);
    return date.toLocaleTimeString('ar-YE', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (quoteLoading && !currentQuote) {
    return <LoadingSpinner message="جاري حساب التسعير..." />;
  }

  if (quoteError && !currentQuote) {
    return <ErrorView message={quoteError} onRetry={handleRequestQuote} />;
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>تسعير مبدئي</Text>

        {slotsLoading && (
          <ActivityIndicator
            size="small"
            color={colors.primary.main}
            style={styles.loader}
          />
        )}

        {slots.length > 0 && (
          <View style={styles.slotsSection}>
            <Text style={styles.slotsTitle}>اختر فترة التوصيل:</Text>
            {slots.map(slot => (
              <TouchableOpacity
                key={slot.id}
                style={[
                  styles.slotCard,
                  selectedSlotId === slot.id && styles.slotCardSelected,
                  !slot.available && styles.slotCardDisabled,
                ]}
                onPress={() => slot.available && setSelectedSlotId(slot.id)}
                disabled={!slot.available}>
                <View style={styles.slotInfo}>
                  <Text style={styles.slotTime}>
                    {formatTime(slot.startTime)} - {formatTime(slot.endTime)}
                  </Text>
                  {slot.capacity && slot.booked !== undefined && (
                    <Text style={styles.slotCapacity}>
                      {slot.booked}/{slot.capacity} محجوز
                    </Text>
                  )}
                </View>
                {!slot.available && (
                  <Text style={styles.slotUnavailable}>غير متاح</Text>
                )}
              </TouchableOpacity>
            ))}
          </View>
        )}

        {currentQuote && (
          <View style={styles.quoteSection}>
            <View style={styles.quoteRow}>
              <Text style={styles.quoteLabel}>المجموع الفرعي:</Text>
              <Text style={styles.quoteValue}>
                {currentQuote.itemsFee.toFixed(2)} {currentQuote.currency}
              </Text>
            </View>
            <View style={styles.quoteRow}>
              <Text style={styles.quoteLabel}>رسوم التوصيل:</Text>
              <Text style={styles.quoteValue}>
                {currentQuote.deliveryFee.toFixed(2)} {currentQuote.currency}
              </Text>
            </View>
            <View style={[styles.quoteRow, styles.totalRow]}>
              <Text style={styles.totalLabel}>الإجمالي:</Text>
              <Text style={styles.totalValue}>
                {currentQuote.total.toFixed(2)} {currentQuote.currency}
              </Text>
            </View>

            {currentQuote.estimatedDeliveryTime && (
              <View style={styles.deliveryInfo}>
                <Text style={styles.deliveryLabel}>الوقت المتوقع:</Text>
                <Text style={styles.deliveryValue}>
                  {currentQuote.estimatedDeliveryTime} دقيقة
                </Text>
              </View>
            )}

            {currentQuote.expiresAt && (
              <Text style={styles.expiresText}>
                ينتهي التسعير في:{' '}
                {new Date(currentQuote.expiresAt).toLocaleString('ar-YE')}
              </Text>
            )}
          </View>
        )}

        <View style={styles.actions}>
          {!currentQuote && (
            <TouchableOpacity
              style={[styles.button, styles.quoteButton]}
              onPress={handleRequestQuote}
              disabled={quoteLoading}>
              {quoteLoading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.buttonText}>طلب تسعير</Text>
              )}
            </TouchableOpacity>
          )}

          {currentQuote && (
            <>
              <TouchableOpacity
                style={[styles.button, styles.refreshButton]}
                onPress={handleRequestQuote}
                disabled={quoteLoading}>
                {quoteLoading ? (
                  <ActivityIndicator color={colors.primary.main} />
                ) : (
                  <Text style={[styles.buttonText, styles.refreshButtonText]}>
                    تحديث التسعير
                  </Text>
                )}
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, styles.checkoutButton]}
                onPress={handleProceedToCheckout}>
                <Text style={styles.buttonText}>المتابعة للدفع</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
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
    padding: padding: spacing[4],
    borderRadius: 12,
  },
  sectionTitle: {
    ...typography.textVariants.subheadingLg,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: spacing[4],
    textAlign: 'right',
  },
  loader: {
    marginVertical: 16,
  },
  slotsSection: {
    marginBottom: spacing[6],
  },
  slotsTitle: {
    ...typography.textVariants.bodyLg,
    fontWeight: '600',
    color: '#000',
    marginBottom: 12,
    textAlign: 'right',
  },
  slotCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: padding: spacing[4],
    marginBottom: spacing[2],
    borderWidth: 1,
    borderColor: colors.neutral.border,
    borderRadius: 8,
    backgroundColor: colors.neutral.backgroundAlt,
  },
  slotCardSelected: {
    borderColor: colors.primary.main,
    backgroundColor: colors.primary.surface,
  },
  slotCardDisabled: {
    opacity: 0.5,
  },
  slotInfo: {
    flex: 1,
  },
  slotTime: {
    ...typography.textVariants.bodyMd,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
    textAlign: 'right',
  },
  slotCapacity: {
    ...typography.textVariants.caption,
    color: colors.neutral.textSubtle,
    textAlign: 'right',
  },
  slotUnavailable: {
    ...typography.textVariants.caption,
    color: colors.semantic.error,
    fontWeight: '600',
  },
  quoteSection: {
    marginBottom: spacing[6],
    padding: padding: spacing[4],
    backgroundColor: colors.neutral.backgroundAlt,
    borderRadius: 8,
  },
  quoteRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing[2],
  },
  quoteLabel: {
    ...typography.textVariants.bodyMd,
    color: colors.neutral.textSubtle,
    textAlign: 'right',
  },
  quoteValue: {
    ...typography.textVariants.bodyMd,
    color: '#000',
    fontWeight: '600',
    textAlign: 'right',
  },
  totalRow: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: colors.neutral.border,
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
  deliveryInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.neutral.border,
  },
  deliveryLabel: {
    ...typography.textVariants.bodyMd,
    color: colors.neutral.textSubtle,
  },
  deliveryValue: {
    ...typography.textVariants.bodyMd,
    color: colors.primary.main,
    fontWeight: '600',
  },
  expiresText: {
    ...typography.textVariants.caption,
    color: colors.neutral.muted,
    marginTop: 8,
    textAlign: 'right',
  },
  actions: {
    gap: 12,
  },
  button: {
    padding: padding: spacing[4],
    borderRadius: 8,
    alignItems: 'center',
  },
  quoteButton: {
    backgroundColor: colors.primary.main,
  },
  refreshButton: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: colors.primary.main,
  },
  checkoutButton: {
    backgroundColor: colors.semantic.success,
  },
  buttonText: {
    color: '#fff',
    ...typography.textVariants.bodyLg,
    fontWeight: '600',
  },
  refreshButtonText: {
    color: colors.primary.main,
  },
});












