import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { useWltStore } from '../../store/wltStore';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { ErrorView } from '../../components/common/ErrorView';
import { colors } from '../../../lib/tokens';


export const WltPaymentIntentScreen: React.FC = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { intentId, orderId } = route.params as {
    intentId: string;
    orderId?: string;
  };
  const {
    selectedPaymentIntent,
    paymentIntentsLoading,
    paymentIntentsError,
    fetchPaymentIntent,
    confirmPaymentIntent,
    pollPaymentStatus,
  } = useWltStore();
  const [processing, setProcessing] = useState(false);
  const [polling, setPolling] = useState(false);

  useEffect(() => {
    fetchPaymentIntent(intentId);

    // Start polling if status is processing
    if (selectedPaymentIntent?.status === 'processing') {
      startPolling();
    }
  }, [intentId, fetchPaymentIntent]);

  useEffect(() => {
    if (selectedPaymentIntent?.status === 'processing' && !polling) {
      startPolling();
    }
  }, [selectedPaymentIntent]);

  const startPolling = () => {
    if (polling) return;

    setPolling(true);
    const interval = setInterval(async () => {
      try {
        const status = await pollPaymentStatus(intentId);
        if (status !== 'processing' && status !== 'pending') {
          clearInterval(interval);
          setPolling(false);
          if (status === 'succeeded') {
            Alert.alert('نجح', 'تم الدفع بنجاح', [
              {
                text: 'حسناً',
                onPress: () => navigation.goBack(),
              },
            ]);
          }
        }
      } catch (error) {
        clearInterval(interval);
        setPolling(false);
      }
    }, 3000);

    // Stop polling after 5 minutes
    setTimeout(() => {
      clearInterval(interval);
      setPolling(false);
    }, 300000);
  };

  const handleConfirm = async () => {
    if (!selectedPaymentIntent) {
      return;
    }

    setProcessing(true);
    try {
      await confirmPaymentIntent(intentId, {
        paymentMethodId: selectedPaymentIntent.paymentMethodId,
      });
      Alert.alert('نجح', 'تم تأكيد الدفع', [
        {
          text: 'حسناً',
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (error: any) {
      Alert.alert('خطأ', error.message || 'فشل تأكيد الدفع');
    } finally {
      setProcessing(false);
    }
  };

  const handleAction = () => {
    if (selectedPaymentIntent?.actionData?.url) {
      // Open external URL for payment
      Alert.alert('معلومات', 'سيتم فتح صفحة الدفع');
    }
  };

  if (paymentIntentsLoading && !selectedPaymentIntent) {
    return <LoadingSpinner message="جاري التحميل..." />;
  }

  if (paymentIntentsError) {
    return (
      <ErrorView
        message={paymentIntentsError}
        onRetry={() => fetchPaymentIntent(intentId)}
      />
    );
  }

  if (!selectedPaymentIntent) {
    return null;
  }

  const getStatusText = (status: string): string => {
    const statusMap: Record<string, string> = {
      pending: 'قيد الانتظار',
      processing: 'قيد المعالجة',
      succeeded: 'نجح',
      failed: 'فشل',
      cancelled: 'ملغى',
      requires_action: 'يتطلب إجراء',
    };
    return statusMap[status] || status;
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>حالة الدفع</Text>
        <View
          style={[
            styles.statusCard,
            selectedPaymentIntent.status === 'succeeded' &&
              styles.statusCardSuccess,
            selectedPaymentIntent.status === 'failed' && styles.statusCardError,
          ]}>
          <Text style={styles.statusText}>
            {getStatusText(selectedPaymentIntent.status)}
          </Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>معلومات الدفع</Text>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>المبلغ:</Text>
          <Text style={styles.infoValue}>
            {selectedPaymentIntent.amount.toFixed(2)}{' '}
            {selectedPaymentIntent.currency}
          </Text>
        </View>
        {orderId && (
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>رقم الطلب:</Text>
            <Text style={styles.infoValue}>{orderId}</Text>
          </View>
        )}
        {selectedPaymentIntent.paymentMethod && (
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>طريقة الدفع:</Text>
            <Text style={styles.infoValue}>
              {selectedPaymentIntent.paymentMethod.nameAr}
            </Text>
          </View>
        )}
      </View>

      {selectedPaymentIntent.requiresAction && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>إجراء مطلوب</Text>
          <Text style={styles.actionText}>يرجى إكمال عملية الدفع</Text>
          <TouchableOpacity style={styles.actionButton} onPress={handleAction}>
            <Text style={styles.actionButtonText}>متابعة الدفع</Text>
          </TouchableOpacity>
        </View>
      )}

      {selectedPaymentIntent.status === 'pending' && (
        <View style={styles.actions}>
          <TouchableOpacity
            style={[
              styles.confirmButton,
              processing && styles.confirmButtonDisabled,
            ]}
            onPress={handleConfirm}
            disabled={processing}>
            {processing ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.confirmButtonText}>تأكيد الدفع</Text>
            )}
          </TouchableOpacity>
        </View>
      )}

      {selectedPaymentIntent.status === 'processing' && (
        <View style={styles.processingSection}>
          <ActivityIndicator size="large" color={colors.primary.main} />
          <Text style={styles.processingText}>جاري معالجة الدفع...</Text>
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
  statusCard: {
    padding: padding: spacing[4],
    borderRadius: 8,
    backgroundColor: colors.neutral.surface,
    alignItems: 'center',
  },
  statusCardSuccess: {
    backgroundColor: colors.semantic.successSurface,
  },
  statusCardError: {
    backgroundColor: colors.semantic.errorSurface,
  },
  statusText: {
    ...typography.textVariants.subheadingMd,
    fontWeight: 'bold',
    color: '#000',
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
  actionText: {
    ...typography.textVariants.bodyMd,
    color: colors.neutral.textSubtle,
    marginBottom: spacing[4],
    textAlign: 'right',
  },
  actionButton: {
    backgroundColor: colors.primary.main,
    padding: padding: spacing[4],
    borderRadius: 8,
    alignItems: 'center',
  },
  actionButtonText: {
    color: '#fff',
    ...typography.textVariants.bodyLg,
    fontWeight: '600',
  },
  actions: {
    padding: padding: spacing[4],
    paddingBottom: 32,
  },
  confirmButton: {
    backgroundColor: colors.primary.main,
    padding: padding: spacing[4],
    borderRadius: 8,
    alignItems: 'center',
  },
  confirmButtonDisabled: {
    opacity: 0.6,
  },
  confirmButtonText: {
    color: '#fff',
    ...typography.textVariants.bodyLg,
    fontWeight: '600',
  },
  processingSection: {
    padding: 32,
    alignItems: 'center',
  },
  processingText: {
    marginTop: 16,
    ...typography.textVariants.bodyMd,
    color: colors.neutral.textSubtle,
    textAlign: 'center',
  },
});












