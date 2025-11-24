import React, { useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { useRoute } from '@react-navigation/native';
import { useArbStore } from '../../store/arbStore';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { ErrorView } from '../../components/common/ErrorView';
import { colors } from '../../../lib/tokens';


export const ArbEscrowStatusScreen: React.FC = () => {
  const route = useRoute();
  const { bookingId } = route.params as { bookingId: string };
  const {
    selectedBooking,
    bookingsLoading,
    bookingsError,
    fetchBookingDetails,
    fetchEscrowStatus,
  } = useArbStore();
  const [refreshing, setRefreshing] = React.useState(false);

  useEffect(() => {
    fetchBookingDetails(bookingId);
    fetchEscrowStatus(bookingId);
  }, [bookingId, fetchBookingDetails, fetchEscrowStatus]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await Promise.all([
      fetchBookingDetails(bookingId),
      fetchEscrowStatus(bookingId),
    ]);
    setRefreshing(false);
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

  const getStatusColor = (status: string): string => {
    switch (status) {
      case 'held':
        return colors.semantic.warning;
      case 'released':
        return colors.semantic.success;
      case 'refunded':
        return colors.semantic.error;
      default:
        return colors.neutral.textSubtle;
    }
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
      }>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>حالة العربون</Text>
        <View
          style={[
            styles.statusCard,
            { borderColor: getStatusColor(selectedBooking.escrowStatus) },
          ]}>
          <Text
            style={[
              styles.statusText,
              { color: getStatusColor(selectedBooking.escrowStatus) },
            ]}>
            {getEscrowStatusText(selectedBooking.escrowStatus)}
          </Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>معلومات العربون</Text>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>المبلغ:</Text>
          <Text style={styles.infoValue}>
            {selectedBooking.depositAmount.toFixed(2)}{' '}
            {selectedBooking.currency}
          </Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>حالة الحجز:</Text>
          <Text style={styles.infoValue}>
            {selectedBooking.status === 'completed'
              ? 'مكتمل'
              : selectedBooking.status === 'cancelled'
                ? 'ملغى'
                : 'قيد التنفيذ'}
          </Text>
        </View>
      </View>

      <View style={styles.infoSection}>
        <Text style={styles.infoTitle}>معلومات مهمة:</Text>
        <Text style={styles.infoText}>• العربون محجوز لحين إكمال الحجز</Text>
        <Text style={styles.infoText}>
          • سيتم إفراج العربون تلقائياً عند إكمال الحجز
        </Text>
        <Text style={styles.infoText}>
          • في حالة الإلغاء، سيتم استرداد العربون حسب السياسات
        </Text>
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
  statusCard: {
    padding: padding: spacing[6],
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    backgroundColor: colors.neutral.backgroundAlt,
  },
  statusText: {
    ...typography.textVariants.subheadingLg,
    fontWeight: 'bold',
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
  infoSection: {
    backgroundColor: colors.primary.surface,
    padding: padding: spacing[4],
    padding: padding: spacing[4],
    borderRadius: 8,
  },
  infoTitle: {
    ...typography.textVariants.bodyMd,
    fontWeight: 'bold',
    color: colors.primary.main,
    marginBottom: 12,
    textAlign: 'right',
  },
  infoText: {
    ...typography.textVariants.bodySm,
    color: colors.neutral.text,
    marginBottom: spacing[2],
    textAlign: 'right',
    lineHeight: 20,
  },
});












