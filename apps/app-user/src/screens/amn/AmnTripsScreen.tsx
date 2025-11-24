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
import { useAmnStore } from '../../store/amnStore';
import { AmnTrip } from '../../types/amn';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { ErrorView } from '../../components/common/ErrorView';
import { EmptyState } from '../../components/common/EmptyState';
import { colors } from '../../../lib/tokens';

export const AmnTripsScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { trips, tripsLoading, tripsError, fetchTrips } = useAmnStore();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchTrips();
  }, [fetchTrips]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchTrips();
    setRefreshing(false);
  };

  const handleTripPress = (trip: AmnTrip) => {
    navigation.navigate('AmnTripDetails', { tripId: trip.id });
  };

  const getStatusText = (status: string): string => {
    const statusMap: Record<string, string> = {
      pending: 'قيد الانتظار',
      confirmed: 'مؤكد',
      in_progress: 'قيد التنفيذ',
      completed: 'مكتمل',
      cancelled: 'ملغى',
    };
    return statusMap[status] || status;
  };

  const renderTrip = ({ item }: { item: AmnTrip }) => (
    <TouchableOpacity
      style={styles.tripCard}
      onPress={() => handleTripPress(item)}>
      <View style={styles.tripInfo}>
        <Text style={styles.tripNumber}>رحلة #{item.tripNumber}</Text>
        <Text style={styles.tripLocation} numberOfLines={1}>
          {item.pickupLocation.nameAr} → {item.dropoffLocation.nameAr}
        </Text>
        <View style={styles.tripFooter}>
          <Text style={styles.tripPrice}>
            {item.estimatedPrice.toFixed(2)} {item.currency}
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

  if (tripsLoading && trips.length === 0) {
    return <LoadingSpinner message="جاري تحميل الرحلات..." />;
  }

  if (tripsError && trips.length === 0) {
    return <ErrorView message={tripsError} onRetry={fetchTrips} />;
  }

  if (trips.length === 0) {
    return (
      <View style={styles.container}>
        <EmptyState
          title="لا توجد رحلات"
          message="لم تقم بإنشاء أي رحلات بعد"
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={trips}
        renderItem={renderTrip}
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
  tripCard: {
    backgroundColor: colors.background.primary,
    borderRadius: 12,
    padding: padding: spacing[4],
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  tripInfo: {
    flex: 1,
  },
  tripNumber: {
    ...typography.textVariants.caption,
    color: colors.neutral.textSubtle,
    marginBottom: 4,
    textAlign: 'right',
  },
  tripLocation: {
    ...typography.textVariants.bodyMd,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: spacing[2],
    textAlign: 'right',
  },
  tripFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  tripPrice: {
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












