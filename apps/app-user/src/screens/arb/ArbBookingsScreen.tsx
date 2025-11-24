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
import { useArbStore } from '../../store/arbStore';
import { ArbBooking } from '../../types/arb';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { ErrorView } from '../../components/common/ErrorView';
import { EmptyState } from '../../components/common/EmptyState';
import { colors } from '../../../lib/tokens';


export const ArbBookingsScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { bookings, bookingsLoading, bookingsError, fetchBookings } =
    useArbStore();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchBookings();
    setRefreshing(false);
  };

  const handleBookingPress = (booking: ArbBooking) => {
    navigation.navigate('ArbBookingDetails', { bookingId: booking.id });
  };

  const getStatusText = (status: string): string => {
    const statusMap: Record<string, string> = {
      pending: 'قيد الانتظار',
      confirmed: 'مؤكد',
      in_progress: 'قيد التنفيذ',
      completed: 'مكتمل',
      cancelled: 'ملغى',
      disputed: 'نزاع',
    };
    return statusMap[status] || status;
  };

  const renderBooking = ({ item }: { item: ArbBooking }) => (
    <TouchableOpacity
      style={styles.bookingCard}
      onPress={() => handleBookingPress(item)}>
      <View style={styles.bookingInfo}>
        <Text style={styles.bookingNumber}>حجز #{item.bookingNumber}</Text>
        <Text style={styles.bookingTitle} numberOfLines={2}>
          {item.offerTitleAr}
        </Text>
        <Text style={styles.bookingProvider}>{item.providerNameAr}</Text>
        <View style={styles.bookingFooter}>
          <Text style={styles.bookingPrice}>
            {item.price.toFixed(2)} {item.currency}
          </Text>
          <View
            style={[
              styles.statusBadge,
              item.status === 'completed' && styles.statusBadgeCompleted,
              item.status === 'cancelled' && styles.statusBadgeCancelled,
            ]}>
            <Text
              style={[
                styles.statusText,
                item.status === 'completed' && styles.statusTextCompleted,
                item.status === 'cancelled' && styles.statusTextCancelled,
              ]}>
              {getStatusText(item.status)}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  if (bookingsLoading && bookings.length === 0) {
    return <LoadingSpinner message="جاري تحميل الحجوزات..." />;
  }

  if (bookingsError && bookings.length === 0) {
    return <ErrorView message={bookingsError} onRetry={fetchBookings} />;
  }

  if (bookings.length === 0) {
    return (
      <View style={styles.container}>
        <EmptyState
          title="لا توجد حجوزات"
          message="لم تقم بإنشاء أي حجوزات بعد"
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={bookings}
        renderItem={renderBooking}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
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
  bookingCard: {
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
  bookingInfo: {
    flex: 1,
  },
  bookingNumber: {
    ...typography.textVariants.caption,
    color: colors.neutral.textSubtle,
    marginBottom: 4,
    textAlign: 'right',
  },
  bookingTitle: {
    ...typography.textVariants.bodyMd,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
    textAlign: 'right',
  },
  bookingProvider: {
    ...typography.textVariants.caption,
    color: colors.neutral.textSubtle,
    marginBottom: spacing[2],
    textAlign: 'right',
  },
  bookingFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  bookingPrice: {
    ...typography.textVariants.bodyLg,
    fontWeight: 'bold',
    color: colors.primary.main,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    backgroundColor: colors.neutral.surface,
  },
  statusBadgeCompleted: {
    backgroundColor: colors.semantic.successSurface,
  },
  statusBadgeCancelled: {
    backgroundColor: colors.semantic.errorSurface,
  },
  statusText: {
    ...typography.textVariants.caption,
    color: colors.neutral.textSubtle,
    fontWeight: '600',
  },
  statusTextCompleted: {
    color: colors.semantic.success,
  },
  statusTextCancelled: {
    color: colors.semantic.error,
  },
});












