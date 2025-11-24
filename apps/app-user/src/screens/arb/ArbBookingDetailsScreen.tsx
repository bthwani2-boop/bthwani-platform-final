import React, { useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useArbStore } from '../../store/arbStore';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { ErrorView } from '../../components/common/ErrorView';
import { colors } from '../../../lib/tokens';


export const ArbBookingDetailsScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute();
  const { bookingId } = route.params as { bookingId: string };
  const {
    selectedBooking,
    bookingsLoading,
    bookingsError,
    fetchBookingDetails,
    cancelBooking,
    fetchEscrowStatus,
  } = useArbStore();

  useEffect(() => {
    fetchBookingDetails(bookingId);
    fetchEscrowStatus(bookingId);
  }, [bookingId, fetchBookingDetails, fetchEscrowStatus]);

  const handleChat = () => {
    navigation.navigate('ArbChat', { bookingId });
  };

  const handleEscrowStatus = () => {
    navigation.navigate('ArbEscrowStatus', { bookingId });
  };

  const handleCancel = () => {
    Alert.alert('إلغاء الحجز', 'هل تريد إلغاء هذا الحجز؟', [
      { text: 'لا', style: 'cancel' },
      {
        text: 'نعم',
        style: 'destructive',
        onPress: async () => {
          try {
            await cancelBooking(bookingId);
            Alert.alert('نجح', 'تم إلغاء الحجز');
            navigation.goBack();
          } catch (error: any) {
            Alert.alert('خطأ', error.message || 'فشل إلغاء الحجز');
          }
        },
      },
    ]);
  };

  if (bookingsLoading && !selectedBooking) {
    return <LoadingSpinner message="جاري التحميل..." />;
  }

  if (bookingsError) {
    return (
      <ErrorView
        message={bookingsError}
        onRetry={() => fetchBookingDetails(bookingId)}
      />
    );
  }

  if (!selectedBooking) {
    return null;
  }

  const getEscrowStatusText = (status: string): string => {
    const statusMap: Record<string, string> = {
      pending: 'قيد الانتظار',
      held: 'محجوز',
      released: 'مفرج عنه',
      refunded: 'مسترد',
    };
    return statusMap[status] || status;
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>تفاصيل الحجز</Text>
        <Text style={styles.bookingNumber}>
          حجز #{selectedBooking.bookingNumber}
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>العرض</Text>
        <Text style={styles.offerTitle}>{selectedBooking.offerTitleAr}</Text>
        <Text style={styles.providerName}>
          {selectedBooking.providerNameAr}
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>المعلومات المالية</Text>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>السعر:</Text>
          <Text style={styles.infoValue}>
            {selectedBooking.price.toFixed(2)} {selectedBooking.currency}
          </Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>العربون:</Text>
          <Text style={styles.infoValue}>
            {selectedBooking.depositAmount.toFixed(2)}{' '}
            {selectedBooking.currency}
          </Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>حالة العربون:</Text>
          <Text style={styles.infoValue}>
            {getEscrowStatusText(selectedBooking.escrowStatus)}
          </Text>
        </View>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.button, styles.chatButton]}
          onPress={handleChat}>
          <Text style={styles.buttonText}>المحادثة</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, styles.escrowButton]}
          onPress={handleEscrowStatus}>
          <Text style={styles.buttonText}>حالة العربون</Text>
        </TouchableOpacity>
        {selectedBooking.status === 'pending' && (
          <TouchableOpacity
            style={[styles.button, styles.cancelButton]}
            onPress={handleCancel}>
            <Text style={styles.buttonText}>إلغاء الحجز</Text>
          </TouchableOpacity>
        )}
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
  bookingNumber: {
    ...typography.textVariants.bodyMd,
    color: colors.neutral.textSubtle,
    textAlign: 'right',
  },
  offerTitle: {
    ...typography.textVariants.bodyLg,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
    textAlign: 'right',
  },
  providerName: {
    ...typography.textVariants.bodyMd,
    color: colors.neutral.textSubtle,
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
  actions: {
    padding: padding: spacing[4],
    paddingBottom: 32,
    gap: 12,
  },
  button: {
    padding: padding: spacing[4],
    borderRadius: 8,
    alignItems: 'center',
  },
  chatButton: {
    backgroundColor: colors.primary.main,
  },
  escrowButton: {
    backgroundColor: colors.accent.purple,
  },
  cancelButton: {
    backgroundColor: colors.semantic.error,
  },
  buttonText: {
    color: '#fff',
    ...typography.textVariants.bodyLg,
    fontWeight: '600',
  },
});












