import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { useSndStore } from '../../store/sndStore';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { ErrorView } from '../../components/common/ErrorView';
import { colors } from '../../../lib/tokens';


export const SndTrackingScreen: React.FC = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { requestId } = route.params as { requestId: string };
  const {
    selectedRequest,
    trackingInfo,
    requestsLoading,
    requestsError,
    fetchRequestDetails,
    fetchTracking,
    startTracking,
    stopTracking,
  } = useSndStore();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchRequestDetails(requestId);
    startTracking(requestId);

    return () => {
      stopTracking();
    };
  }, [requestId, fetchRequestDetails, startTracking, stopTracking]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await Promise.all([
      fetchRequestDetails(requestId),
      fetchTracking(requestId),
    ]);
    setRefreshing(false);
  };

  if (requestsLoading && !selectedRequest) {
    return <LoadingSpinner message="جاري التحميل..." />;
  }

  if (requestsError) {
    return (
      <ErrorView
        message={requestsError}
        onRetry={() => fetchRequestDetails(requestId)}
      />
    );
  }

  if (!selectedRequest) {
    return null;
  }

  const getStatusText = (status: string): string => {
    const statusMap: Record<string, string> = {
      pending: 'قيد الانتظار',
      accepted: 'مقبول',
      in_progress: 'قيد التنفيذ',
      completed: 'مكتمل',
      cancelled: 'ملغى',
    };
    return statusMap[status] || status;
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
      }>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>تتبع الطلب</Text>
        <Text style={styles.requestNumber}>
          طلب #{selectedRequest.requestNumber}
        </Text>
      </View>

      <View style={styles.section}>
        <View style={styles.statusCard}>
          <ActivityIndicator size="large" color={colors.primary.main} />
          <Text style={styles.statusText}>
            {getStatusText(selectedRequest.status)}
          </Text>
          {trackingInfo?.estimatedArrival && (
            <Text style={styles.etaText}>
              الوصول المتوقع: {Math.round(trackingInfo.estimatedArrival / 60)}{' '}
              دقيقة
            </Text>
          )}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>معلومات الطلب</Text>
        <Text style={styles.requestTitle}>{selectedRequest.titleAr}</Text>
        <Text style={styles.requestDescription}>
          {selectedRequest.descriptionAr}
        </Text>
        <Text style={styles.requestLocation}>
          {selectedRequest.location.addressAr}
        </Text>
      </View>

      {selectedRequest.providerNameAr && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>مقدم الخدمة</Text>
          <Text style={styles.providerName}>
            {selectedRequest.providerNameAr}
          </Text>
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
    ...typography.textVariants.subheadingMd,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: spacing[4],
    textAlign: 'right',
  },
  requestNumber: {
    ...typography.textVariants.bodyMd,
    color: colors.neutral.textSubtle,
    textAlign: 'right',
  },
  statusCard: {
    padding: 32,
    borderRadius: 12,
    alignItems: 'center',
    backgroundColor: colors.primary.surface,
  },
  statusText: {
    marginTop: 16,
    ...typography.textVariants.subheadingMd,
    fontWeight: 'bold',
    color: colors.primary.main,
    textAlign: 'center',
  },
  etaText: {
    marginTop: 8,
    ...typography.textVariants.bodyMd,
    color: colors.neutral.textSubtle,
    textAlign: 'center',
  },
  requestTitle: {
    ...typography.textVariants.bodyLg,
    fontWeight: '600',
    color: '#000',
    marginBottom: spacing[2],
    textAlign: 'right',
  },
  requestDescription: {
    ...typography.textVariants.bodyMd,
    color: colors.neutral.textSubtle,
    lineHeight: 22,
    marginBottom: spacing[2],
    textAlign: 'right',
  },
  requestLocation: {
    ...typography.textVariants.bodyMd,
    color: '#000',
    textAlign: 'right',
  },
  providerName: {
    ...typography.textVariants.bodyLg,
    fontWeight: '600',
    color: '#000',
    textAlign: 'right',
  },
});












