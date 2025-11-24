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
import { useAmnStore } from '../../store/amnStore';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { ErrorView } from '../../components/common/ErrorView';
import { colors } from '../../../lib/tokens';


export const AmnTripDetailsScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute();
  const { tripId } = route.params as { tripId: string };
  const {
    selectedTrip,
    tripsLoading,
    tripsError,
    fetchTripDetails,
    cancelTrip,
    triggerSOS,
  } = useAmnStore();

  useEffect(() => {
    fetchTripDetails(tripId);
  }, [tripId, fetchTripDetails]);

  const handleTrack = () => {
    navigation.navigate('AmnTripTracking', { tripId });
  };

  const handleCancel = () => {
    Alert.alert('إلغاء الرحلة', 'هل تريد إلغاء هذه الرحلة؟', [
      { text: 'لا', style: 'cancel' },
      {
        text: 'نعم',
        style: 'destructive',
        onPress: async () => {
          try {
            await cancelTrip(tripId);
            Alert.alert('نجح', 'تم إلغاء الرحلة');
            navigation.goBack();
          } catch (error: any) {
            Alert.alert('خطأ', error.message || 'فشل إلغاء الرحلة');
          }
        },
      },
    ]);
  };

  const handleSOS = () => {
    Alert.alert('تفعيل SOS', 'هل تريد تفعيل SOS؟', [
      { text: 'إلغاء', style: 'cancel' },
      {
        text: 'تفعيل',
        style: 'destructive',
        onPress: async () => {
          try {
            await triggerSOS(tripId);
            Alert.alert('نجح', 'تم تفعيل SOS');
          } catch (error: any) {
            Alert.alert('خطأ', error.message || 'فشل تفعيل SOS');
          }
        },
      },
    ]);
  };

  const handleRate = () => {
    navigation.navigate('AmnTripRate', { tripId });
  };

  if (tripsLoading && !selectedTrip) {
    return <LoadingSpinner message="جاري التحميل..." />;
  }

  if (tripsError) {
    return (
      <ErrorView
        message={tripsError}
        onRetry={() => fetchTripDetails(tripId)}
      />
    );
  }

  if (!selectedTrip) {
    return null;
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>تفاصيل الرحلة</Text>
        <Text style={styles.tripNumber}>رحلة #{selectedTrip.tripNumber}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>الموقع</Text>
        <View style={styles.locationRow}>
          <Text style={styles.locationLabel}>من:</Text>
          <Text style={styles.locationValue}>
            {selectedTrip.pickupLocation.nameAr}
          </Text>
        </View>
        <View style={styles.locationRow}>
          <Text style={styles.locationLabel}>إلى:</Text>
          <Text style={styles.locationValue}>
            {selectedTrip.dropoffLocation.nameAr}
          </Text>
        </View>
      </View>

      {selectedTrip.captainNameAr && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>الكابتن</Text>
          <Text style={styles.captainName}>{selectedTrip.captainNameAr}</Text>
          {selectedTrip.captainRating && (
            <Text style={styles.captainRating}>
              ⭐ {selectedTrip.captainRating.toFixed(1)}
            </Text>
          )}
        </View>
      )}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>المعلومات</Text>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>المسافة:</Text>
          <Text style={styles.infoValue}>
            {selectedTrip.estimatedDistance.toFixed(2)} كم
          </Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>المدة:</Text>
          <Text style={styles.infoValue}>
            {Math.round(selectedTrip.estimatedDuration / 60)} دقيقة
          </Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>السعر:</Text>
          <Text style={styles.infoValue}>
            {selectedTrip.estimatedPrice.toFixed(2)} {selectedTrip.currency}
          </Text>
        </View>
      </View>

      <View style={styles.actions}>
        {selectedTrip.status === 'in_progress' && (
          <>
            <TouchableOpacity
              style={[styles.button, styles.trackButton]}
              onPress={handleTrack}>
              <Text style={styles.buttonText}>تتبع الرحلة</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, styles.sosButton]}
              onPress={handleSOS}>
              <Text style={styles.buttonText}>SOS</Text>
            </TouchableOpacity>
          </>
        )}
        {selectedTrip.status === 'pending' && (
          <TouchableOpacity
            style={[styles.button, styles.cancelButton]}
            onPress={handleCancel}>
            <Text style={styles.buttonText}>إلغاء الرحلة</Text>
          </TouchableOpacity>
        )}
        {selectedTrip.status === 'completed' && (
          <TouchableOpacity
            style={[styles.button, styles.rateButton]}
            onPress={handleRate}>
            <Text style={styles.buttonText}>تقييم الرحلة</Text>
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
  tripNumber: {
    ...typography.textVariants.bodyMd,
    color: colors.neutral.textSubtle,
    textAlign: 'right',
  },
  locationRow: {
    flexDirection: 'row',
    marginBottom: spacing[2],
  },
  locationLabel: {
    ...typography.textVariants.bodyMd,
    color: colors.neutral.textSubtle,
    marginLeft: 8,
  },
  locationValue: {
    ...typography.textVariants.bodyMd,
    color: '#000',
    fontWeight: '600',
    flex: 1,
    textAlign: 'right',
  },
  captainName: {
    ...typography.textVariants.bodyLg,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
    textAlign: 'right',
  },
  captainRating: {
    ...typography.textVariants.bodyMd,
    color: colors.semantic.warning,
    fontWeight: '600',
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
  trackButton: {
    backgroundColor: colors.primary.main,
  },
  sosButton: {
    backgroundColor: colors.semantic.error,
  },
  cancelButton: {
    backgroundColor: colors.semantic.error,
  },
  rateButton: {
    backgroundColor: colors.semantic.warning,
  },
  buttonText: {
    color: '#fff',
    ...typography.textVariants.bodyLg,
    fontWeight: '600',
  },
});












