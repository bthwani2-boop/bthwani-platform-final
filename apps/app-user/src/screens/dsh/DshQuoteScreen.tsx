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
            color="#0066CC"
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
                  <ActivityIndicator color="#0066CC" />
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
    backgroundColor: '#f5f5f5',
  },
  section: {
    backgroundColor: '#fff',
    padding: 16,
    margin: 16,
    borderRadius: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 16,
    textAlign: 'right',
  },
  loader: {
    marginVertical: 16,
  },
  slotsSection: {
    marginBottom: 24,
  },
  slotsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 12,
    textAlign: 'right',
  },
  slotCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    backgroundColor: '#f9f9f9',
  },
  slotCardSelected: {
    borderColor: '#0066CC',
    backgroundColor: '#E6F2FF',
  },
  slotCardDisabled: {
    opacity: 0.5,
  },
  slotInfo: {
    flex: 1,
  },
  slotTime: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
    textAlign: 'right',
  },
  slotCapacity: {
    fontSize: 12,
    color: '#666',
    textAlign: 'right',
  },
  slotUnavailable: {
    fontSize: 12,
    color: '#ff4444',
    fontWeight: '600',
  },
  quoteSection: {
    marginBottom: 24,
    padding: 16,
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
  },
  quoteRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  quoteLabel: {
    fontSize: 14,
    color: '#666',
    textAlign: 'right',
  },
  quoteValue: {
    fontSize: 14,
    color: '#000',
    fontWeight: '600',
    textAlign: 'right',
  },
  totalRow: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#ddd',
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
  },
  totalValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0066CC',
  },
  deliveryInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#ddd',
  },
  deliveryLabel: {
    fontSize: 14,
    color: '#666',
  },
  deliveryValue: {
    fontSize: 14,
    color: '#0066CC',
    fontWeight: '600',
  },
  expiresText: {
    fontSize: 12,
    color: '#999',
    marginTop: 8,
    textAlign: 'right',
  },
  actions: {
    gap: 12,
  },
  button: {
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  quoteButton: {
    backgroundColor: '#0066CC',
  },
  refreshButton: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#0066CC',
  },
  checkoutButton: {
    backgroundColor: '#00AA00',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  refreshButtonText: {
    color: '#0066CC',
  },
});
