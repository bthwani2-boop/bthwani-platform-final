import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useRoute } from '@react-navigation/native';
import { useDshStore } from '../../store/dshStore';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { ErrorView } from '../../components/common/ErrorView';
import { colors } from '../../../lib/tokens';


export const DshTrackingScreen: React.FC = () => {
  const route = useRoute();
  const { orderId } = route.params as { orderId: string };
  const { tracking, trackingLoading, fetchTracking, selectedOrder } =
    useDshStore();

  useEffect(() => {
    fetchTracking(orderId);
    // Poll for updates every 10 seconds
    const interval = setInterval(() => {
      fetchTracking(orderId);
    }, 10000);

    return () => clearInterval(interval);
  }, [orderId, fetchTracking]);

  if (trackingLoading && !tracking) {
    return <LoadingSpinner />;
  }

  if (!tracking) {
    return (
      <ErrorView
        message="لا توجد معلومات تتبع متاحة"
        onRetry={() => fetchTracking(orderId)}
      />
    );
  }

  const getStatusLabel = (status: string): string => {
    const statusMap: Record<string, string> = {
      pending: 'قيد الانتظار',
      confirmed: 'مؤكد',
      preparing: 'قيد التحضير',
      ready: 'جاهز',
      picked_up: 'تم الاستلام',
      in_transit: 'قيد التوصيل',
      delivered: 'تم التسليم',
    };
    return statusMap[status] || status;
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>حالة الطلب</Text>
        <View style={styles.statusCard}>
          <Text style={styles.statusText}>
            {getStatusLabel(tracking.status)}
          </Text>
        </View>
      </View>

      {tracking.captainName && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>معلومات الكابتن</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>الاسم:</Text>
            <Text style={styles.infoValue}>{tracking.captainName}</Text>
          </View>
          {tracking.captainPhone && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>الهاتف:</Text>
              <Text style={styles.infoValue}>{tracking.captainPhone}</Text>
            </View>
          )}
        </View>
      )}

      {tracking.currentLocation && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>الموقع الحالي</Text>
          {tracking.currentLocation.address ? (
            <Text style={styles.addressText}>
              {tracking.currentLocation.address}
            </Text>
          ) : (
            <Text style={styles.coordinatesText}>
              {tracking.currentLocation.lat.toFixed(6)},{' '}
              {tracking.currentLocation.lng.toFixed(6)}
            </Text>
          )}
        </View>
      )}

      {tracking.estimatedArrival && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>الوقت المتوقع للوصول</Text>
          <Text style={styles.etaText}>
            {new Date(tracking.estimatedArrival).toLocaleString('ar-YE', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </Text>
        </View>
      )}

      {trackingLoading && (
        <View style={styles.loadingIndicator}>
          <ActivityIndicator size="small" color={colors.primary.main} />
          <Text style={styles.loadingText}>جاري التحديث...</Text>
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
  section: {
    backgroundColor: '#fff',
    padding: 16,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 16,
    textAlign: 'right',
  },
  statusCard: {
    backgroundColor: colors.primary.main,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  statusText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  infoLabel: {
    fontSize: 14,
    color: colors.neutral.textSubtle,
    textAlign: 'right',
  },
  infoValue: {
    fontSize: 14,
    color: '#000',
    fontWeight: '600',
    textAlign: 'right',
  },
  addressText: {
    fontSize: 14,
    color: '#000',
    textAlign: 'right',
    lineHeight: 20,
  },
  coordinatesText: {
    fontSize: 12,
    color: colors.neutral.textSubtle,
    textAlign: 'right',
    fontFamily: 'monospace',
  },
  etaText: {
    fontSize: 16,
    color: colors.primary.main,
    fontWeight: '600',
    textAlign: 'right',
  },
  loadingIndicator: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  loadingText: {
    marginLeft: 8,
    fontSize: 14,
    color: colors.neutral.textSubtle,
  },
});












