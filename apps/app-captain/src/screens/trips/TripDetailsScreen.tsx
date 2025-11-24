import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { amnService } from '../../services/amn/amnService';
import { Trip } from '../../types/amn';
import { colors } from '../../../lib/tokens';


export const TripDetailsScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<any>();
  const route = useRoute<{ params: { tripId: string } }>();
  const [loading, setLoading] = useState(true);
  const [trip, setTrip] = useState<Trip | null>(null);

  useEffect(() => {
    loadTrip();
  }, []);

  const loadTrip = async () => {
    try {
      setLoading(true);
      const data = await amnService.getTripDetails(route.params.tripId);
      setTrip(data);
    } catch (error) {
      console.error('Error loading trip:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async () => {
    try {
      await amnService.acceptTrip(route.params.tripId);
      loadTrip();
    } catch (error) {
      console.error('Error accepting trip:', error);
    }
  };

  if (loading || !trip) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary.main} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.label}>رقم الرحلة</Text>
        <Text style={styles.value}>{trip.tripNumber}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>الحالة</Text>
        <Text style={styles.value}>{trip.status}</Text>
      </View>

      {trip.status === 'pending' && (
        <View style={styles.actions}>
          <TouchableOpacity style={styles.acceptButton} onPress={handleAccept}>
            <Text style={styles.buttonText}>{t('trips.accept')}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.sosButton}
            onPress={() => navigation.navigate('TripSOS', { tripId: trip.id })}
          >
            <Text style={styles.buttonText}>{t('trips.sos')}</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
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
  section: {
    backgroundColor: '#fff',
    padding: padding: spacing[4],
    padding: padding: spacing[2],
    borderRadius: 8,
  },
  label: {
    ...typography.textVariants.bodyMd,
    color: colors.neutral.textSubtle,
    marginBottom: 4,
  },
  value: {
    ...typography.textVariants.subheadingMd,
    fontWeight: 'bold',
    color: '#000',
  },
  actions: {
    flexDirection: 'row',
    padding: padding: spacing[4],
    gap: 8,
  },
  acceptButton: {
    flex: 1,
    backgroundColor: colors.primary.main,
    padding: padding: spacing[4],
    borderRadius: 8,
    alignItems: 'center',
  },
  sosButton: {
    flex: 1,
    backgroundColor: colors.semantic.error,
    padding: padding: spacing[4],
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    ...typography.textVariants.bodyLg,
    fontWeight: 'bold',
  },
});










