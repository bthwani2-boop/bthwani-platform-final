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
import { AmnRide } from '../../types/amn';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import { colors } from '../../../lib/tokens';


export const AmnRidesScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { rides, ridesLoading, fetchRides } = useAmnStore();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchRides();
  }, [fetchRides]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchRides();
    setRefreshing(false);
  };

  const handleRidePress = (ride: AmnRide) => {
    navigation.navigate('AmnTripDetails', { tripId: ride.tripId });
  };

  const renderRide = ({ item }: { item: AmnRide }) => (
    <TouchableOpacity
      style={styles.rideCard}
      onPress={() => handleRidePress(item)}>
      <View style={styles.rideInfo}>
        <Text style={styles.rideNumber}>رحلة #{item.tripNumber}</Text>
        <Text style={styles.rideLocation} numberOfLines={1}>
          {item.pickupLocation.nameAr} → {item.dropoffLocation.nameAr}
        </Text>
        <View style={styles.rideFooter}>
          <Text style={styles.ridePrice}>
            {item.price.toFixed(2)} {item.currency}
          </Text>
          {item.rating && (
            <Text style={styles.rideRating}>⭐ {item.rating.toFixed(1)}</Text>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );

  if (ridesLoading && rides.length === 0) {
    return <LoadingSpinner message="جاري تحميل الرحلات..." />;
  }

  if (rides.length === 0) {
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
        data={rides}
        renderItem={renderRide}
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
  rideCard: {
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
  rideInfo: {
    flex: 1,
  },
  rideNumber: {
    ...typography.textVariants.caption,
    color: colors.neutral.textSubtle,
    marginBottom: 4,
    textAlign: 'right',
  },
  rideLocation: {
    ...typography.textVariants.bodyMd,
    fontWeight: '600',
    color: '#000',
    marginBottom: spacing[2],
    textAlign: 'right',
  },
  rideFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ridePrice: {
    ...typography.textVariants.bodyLg,
    fontWeight: 'bold',
    color: colors.primary.main,
  },
  rideRating: {
    ...typography.textVariants.bodyMd,
    color: colors.semantic.warning,
    fontWeight: '600',
  },
});












