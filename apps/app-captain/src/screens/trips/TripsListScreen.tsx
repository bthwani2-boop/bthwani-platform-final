import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { amnService } from '../../services/amn/amnService';
import { Trip } from '../../types/amn';
import { colors } from '../../../lib/tokens';


export const TripsListScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<any>();
  const [loading, setLoading] = useState(true);
  const [trips, setTrips] = useState<Trip[]>([]);

  useEffect(() => {
    loadTrips();
  }, []);

  const loadTrips = async () => {
    try {
      setLoading(true);
      const response = await amnService.getTrips(undefined, 1, 20);
      setTrips(response.data || []);
    } catch (error) {
      console.error('Error loading trips:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderTrip = ({ item }: { item: Trip }) => (
    <TouchableOpacity
      style={styles.tripCard}
      onPress={() => navigation.navigate('TripDetails', { tripId: item.id })}
    >
      <Text style={styles.tripNumber}>{item.tripNumber}</Text>
      <Text style={styles.tripStatus}>{item.status}</Text>
      <Text style={styles.tripFare}>
        {item.fare.toLocaleString()} {item.currency}
      </Text>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary.main} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={trips}
        renderItem={renderTrip}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>لا توجد رحلات</Text>
          </View>
        }
        refreshing={loading}
        onRefresh={loadTrips}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.neutral.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tripCard: {
    backgroundColor: '#fff',
    padding: padding: spacing[4],
    padding: padding: spacing[2],
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.neutral.border,
  },
  tripNumber: {
    ...typography.textVariants.subheadingMd,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  tripStatus: {
    ...typography.textVariants.bodyMd,
    color: colors.neutral.textSubtle,
    marginBottom: 4,
  },
  tripFare: {
    ...typography.textVariants.bodyLg,
    fontWeight: 'bold',
    color: colors.primary.main,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    ...typography.textVariants.bodyLg,
    color: colors.neutral.textSubtle,
  },
});










