import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useRoute } from '@react-navigation/native';
import { useAmnStore } from '../../store/amnStore';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { colors } from '../../../lib/tokens';


export const AmnTripTrackingScreen: React.FC = () => {
  const route = useRoute();
  const { tripId } = route.params as { tripId: string };
  const { trackingInfo, fetchTracking, startTracking, stopTracking } =
    useAmnStore();

  useEffect(() => {
    startTracking(tripId);
    return () => {
      stopTracking();
    };
  }, [tripId, startTracking, stopTracking]);

  if (!trackingInfo) {
    return <LoadingSpinner message="جاري التحميل..." />;
  }

  return (
    <View style={styles.container}>
      <View style={styles.trackingCard}>
        <ActivityIndicator size="large" color={colors.primary.main} />
        <Text style={styles.trackingText}>جاري تتبع الرحلة...</Text>
        {trackingInfo.estimatedArrival && (
          <Text style={styles.etaText}>
            الوصول المتوقع: {Math.round(trackingInfo.estimatedArrival / 60)}{' '}
            دقيقة
          </Text>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.neutral.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  trackingCard: {
    backgroundColor: '#fff',
    padding: 32,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  trackingText: {
    marginTop: 16,
    ...typography.textVariants.bodyLg,
    fontWeight: '600',
    color: '#000',
    textAlign: 'center',
  },
  etaText: {
    marginTop: 8,
    ...typography.textVariants.bodyMd,
    color: colors.neutral.textSubtle,
    textAlign: 'center',
  },
});












