import React, { useEffect, useState } from 'react';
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


export const DshEtaScreen: React.FC = () => {
  const route = useRoute();
  const { orderId } = route.params as { orderId: string };
  const { selectedOrder, fetchOrderDetails, ordersLoading, ordersError } =
    useDshStore();
  const [eta, setEta] = useState<{ eta: string; minutes: number } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!selectedOrder || selectedOrder.id !== orderId) {
      fetchOrderDetails(orderId);
    }
    fetchETA();

    // Poll ETA every 30 seconds
    const interval = setInterval(() => {
      fetchETA();
    }, 30000);

    return () => clearInterval(interval);
  }, [orderId, selectedOrder, fetchOrderDetails]);

  const fetchETA = async () => {
    try {
      setLoading(true);
      // TODO: Replace with actual API call
      // const etaData = await dshService.getETA(orderId);
      // setEta(etaData);

      // Mock data for now
      if (selectedOrder?.estimatedDeliveryAt) {
        const estimatedDate = new Date(selectedOrder.estimatedDeliveryAt);
        const now = new Date();
        const minutes = Math.ceil(
          (estimatedDate.getTime() - now.getTime()) / (1000 * 60),
        );
        setEta({
          eta: estimatedDate.toISOString(),
          minutes: minutes > 0 ? minutes : 0,
        });
      }
    } catch (error: any) {
      console.error('ETA error:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatETA = (minutes: number): string => {
    if (minutes <= 0) {
      return 'قريباً';
    }
    if (minutes < 60) {
      return `${minutes} دقيقة`;
    }
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (mins === 0) {
      return `${hours} ساعة`;
    }
    return `${hours} ساعة و ${mins} دقيقة`;
  };

  const formatDateTime = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleString('ar-YE', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (ordersLoading && !selectedOrder) {
    return <LoadingSpinner message="جاري التحميل..." />;
  }

  if (ordersError) {
    return (
      <ErrorView
        message={ordersError}
        onRetry={() => fetchOrderDetails(orderId)}
      />
    );
  }

  if (!selectedOrder) {
    return null;
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>الوقت المتوقع للوصول</Text>
        <Text style={styles.orderNumber}>طلب #{selectedOrder.orderNumber}</Text>
      </View>

      {loading && !eta && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary.main} />
          <Text style={styles.loadingText}>جاري حساب الوقت المتوقع...</Text>
        </View>
      )}

      {eta && (
        <View style={styles.etaSection}>
          <View style={styles.etaCard}>
            <Text style={styles.etaLabel}>الوقت المتوقع</Text>
            <Text style={styles.etaValue}>{formatETA(eta.minutes)}</Text>
            {eta.eta && (
              <Text style={styles.etaDateTime}>{formatDateTime(eta.eta)}</Text>
            )}
          </View>

          <View style={styles.infoSection}>
            <Text style={styles.infoTitle}>معلومات مهمة:</Text>
            <Text style={styles.infoText}>
              • الوقت المتوقع قد يتغير حسب حركة المرور
            </Text>
            <Text style={styles.infoText}>• سيتم إشعارك عند وصول الكابتن</Text>
            <Text style={styles.infoText}>
              • يمكنك تتبع الطلب في الوقت الفعلي
            </Text>
          </View>
        </View>
      )}

      {selectedOrder.status === 'in_transit' && (
        <View style={styles.trackingSection}>
          <Text style={styles.trackingText}>الطلب قيد التوصيل الآن</Text>
        </View>
      )}

      {selectedOrder.status === 'delivered' && (
        <View style={styles.deliveredSection}>
          <Text style={styles.deliveredText}>✅ تم التسليم</Text>
          {selectedOrder.deliveredAt && (
            <Text style={styles.deliveredTime}>
              {formatDateTime(selectedOrder.deliveredAt)}
            </Text>
          )}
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
    padding: padding: spacing[4],
    marginBottom: 12,
  },
  sectionTitle: {
    ...typography.textVariants.subheadingLg,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: spacing[2],
    textAlign: 'right',
  },
  orderNumber: {
    ...typography.textVariants.bodyMd,
    color: colors.neutral.textSubtle,
    textAlign: 'right',
  },
  loadingContainer: {
    padding: 32,
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    ...typography.textVariants.bodyMd,
    color: colors.neutral.textSubtle,
    textAlign: 'center',
  },
  etaSection: {
    padding: padding: spacing[4],
  },
  etaCard: {
    backgroundColor: colors.primary.main,
    padding: 32,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: spacing[6],
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  etaLabel: {
    ...typography.textVariants.bodyMd,
    color: '#fff',
    opacity: 0.9,
    marginBottom: spacing[2],
  },
  etaValue: {
    ...typography.textVariants.displayLg,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: spacing[2],
  },
  etaDateTime: {
    ...typography.textVariants.bodyMd,
    color: '#fff',
    opacity: 0.9,
  },
  infoSection: {
    backgroundColor: colors.primary.surface,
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
  trackingSection: {
    backgroundColor: colors.semantic.warningSurface,
    padding: padding: spacing[4],
    padding: padding: spacing[4],
    borderRadius: 8,
    alignItems: 'center',
  },
  trackingText: {
    ...typography.textVariants.bodyLg,
    fontWeight: '600',
    color: colors.semantic.warning,
    textAlign: 'center',
  },
  deliveredSection: {
    backgroundColor: colors.semantic.successSurface,
    padding: padding: spacing[6],
    padding: padding: spacing[4],
    borderRadius: 8,
    alignItems: 'center',
  },
  deliveredText: {
    ...typography.textVariants.subheadingLg,
    fontWeight: 'bold',
    color: colors.semantic.success,
    marginBottom: spacing[2],
  },
  deliveredTime: {
    ...typography.textVariants.bodyMd,
    color: colors.neutral.textSubtle,
  },
});












