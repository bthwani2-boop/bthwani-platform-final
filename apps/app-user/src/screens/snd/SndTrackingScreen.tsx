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
          <ActivityIndicator size="large" color="#0066CC" />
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
    backgroundColor: '#f5f5f5',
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
  requestNumber: {
    fontSize: 14,
    color: '#666',
    textAlign: 'right',
  },
  statusCard: {
    padding: 32,
    borderRadius: 12,
    alignItems: 'center',
    backgroundColor: '#E6F2FF',
  },
  statusText: {
    marginTop: 16,
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0066CC',
    textAlign: 'center',
  },
  etaText: {
    marginTop: 8,
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  requestTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 8,
    textAlign: 'right',
  },
  requestDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 22,
    marginBottom: 8,
    textAlign: 'right',
  },
  requestLocation: {
    fontSize: 14,
    color: '#000',
    textAlign: 'right',
  },
  providerName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    textAlign: 'right',
  },
});
