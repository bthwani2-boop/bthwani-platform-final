import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import {useNavigation, useRoute} from '@react-navigation/native';
import {useDshStore} from '../../store/dshStore';
import {LoadingSpinner} from '../../components/common/LoadingSpinner';
import {ErrorView} from '../../components/common/ErrorView';

export const DshPaymentScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const {orderId, intentId} = route.params as {
    orderId: string;
    intentId?: string;
  };

  const {
    selectedOrder,
    fetchOrderDetails,
    ordersLoading,
    ordersError,
  } = useDshStore();
  const [processing, setProcessing] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<
    'pending' | 'processing' | 'succeeded' | 'failed'
  >('pending');

  useEffect(() => {
    if (orderId) {
      fetchOrderDetails(orderId);
    }
    if (intentId) {
      // TODO: Poll payment status
      checkPaymentStatus(intentId);
    }
  }, [orderId, intentId, fetchOrderDetails]);

  const checkPaymentStatus = async (intentId: string) => {
    // TODO: Implement payment status polling
    // const status = await wltService.getPaymentIntentStatus(intentId);
    // setPaymentStatus(status);
  };

  const handlePayment = async (method: 'wallet' | 'cash' | 'card') => {
    if (!selectedOrder) {
      Alert.alert('خطأ', 'لا يوجد طلب للدفع');
      return;
    }

    setProcessing(true);
    try {
      // TODO: Integrate with WLT service
      // const intent = await wltService.createPaymentIntent({
      //   orderId: selectedOrder.id,
      //   amount: selectedOrder.total,
      //   currency: selectedOrder.currency,
      //   paymentMethod: method,
      // });

      // Navigate to payment processing
      Alert.alert(
        'نجح',
        'تم بدء عملية الدفع. سيتم توجيهك لصفحة الدفع.',
        [
          {
            text: 'حسناً',
            onPress: () => {
              // Navigate to payment processing or external payment gateway
              navigation.goBack();
            },
          },
        ],
      );
    } catch (error: any) {
      Alert.alert('خطأ', error.message || 'فشل بدء عملية الدفع');
    } finally {
      setProcessing(false);
    }
  };

  if (ordersLoading && !selectedOrder) {
    return <LoadingSpinner message="جاري التحميل..." />;
  }

  if (ordersError) {
    return <ErrorView message={ordersError} onRetry={() => fetchOrderDetails(orderId)} />;
  }

  if (!selectedOrder) {
    return null;
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>ملخص الطلب</Text>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>رقم الطلب:</Text>
          <Text style={styles.summaryValue}>#{selectedOrder.orderNumber}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>المجموع:</Text>
          <Text style={styles.summaryValue}>
            {selectedOrder.total.toFixed(2)} {selectedOrder.currency}
          </Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>اختر طريقة الدفع</Text>

        <TouchableOpacity
          style={[
            styles.paymentMethod,
            selectedOrder.paymentMethod === 'wallet' && styles.paymentMethodSelected,
          ]}
          onPress={() => handlePayment('wallet')}
          disabled={processing}>
          <View style={styles.paymentMethodInfo}>
            <Text style={styles.paymentMethodName}>المحفظة</Text>
            <Text style={styles.paymentMethodDesc}>
              الدفع من رصيد المحفظة
            </Text>
          </View>
          {processing && <ActivityIndicator size="small" color="#0066CC" />}
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.paymentMethod,
            selectedOrder.paymentMethod === 'cash' && styles.paymentMethodSelected,
          ]}
          onPress={() => handlePayment('cash')}
          disabled={processing}>
          <View style={styles.paymentMethodInfo}>
            <Text style={styles.paymentMethodName}>نقدي عند الاستلام</Text>
            <Text style={styles.paymentMethodDesc}>
              الدفع نقداً عند استلام الطلب
            </Text>
          </View>
          {processing && <ActivityIndicator size="small" color="#0066CC" />}
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.paymentMethod,
            selectedOrder.paymentMethod === 'card' && styles.paymentMethodSelected,
          ]}
          onPress={() => handlePayment('card')}
          disabled={processing}>
          <View style={styles.paymentMethodInfo}>
            <Text style={styles.paymentMethodName}>بطاقة</Text>
            <Text style={styles.paymentMethodDesc}>
              الدفع بالبطاقة الائتمانية
            </Text>
          </View>
          {processing && <ActivityIndicator size="small" color="#0066CC" />}
        </TouchableOpacity>
      </View>

      {paymentStatus === 'processing' && (
        <View style={styles.processingSection}>
          <ActivityIndicator size="large" color="#0066CC" />
          <Text style={styles.processingText}>جاري معالجة الدفع...</Text>
        </View>
      )}

      {paymentStatus === 'succeeded' && (
        <View style={styles.successSection}>
          <Text style={styles.successText}>✅ تم الدفع بنجاح</Text>
        </View>
      )}

      {paymentStatus === 'failed' && (
        <View style={styles.errorSection}>
          <Text style={styles.errorText}>❌ فشل الدفع</Text>
          <Text style={styles.errorSubtext}>
            يرجى المحاولة مرة أخرى أو اختيار طريقة دفع أخرى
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
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#666',
    textAlign: 'right',
  },
  summaryValue: {
    fontSize: 14,
    color: '#000',
    fontWeight: '600',
    textAlign: 'right',
  },
  paymentMethod: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    backgroundColor: '#f9f9f9',
  },
  paymentMethodSelected: {
    borderColor: '#0066CC',
    backgroundColor: '#E6F2FF',
  },
  paymentMethodInfo: {
    flex: 1,
  },
  paymentMethodName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
    textAlign: 'right',
  },
  paymentMethodDesc: {
    fontSize: 12,
    color: '#666',
    textAlign: 'right',
  },
  processingSection: {
    backgroundColor: '#E6F2FF',
    padding: 24,
    alignItems: 'center',
    margin: 16,
    borderRadius: 8,
  },
  processingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#0066CC',
    textAlign: 'center',
  },
  successSection: {
    backgroundColor: '#E8F5E9',
    padding: 24,
    alignItems: 'center',
    margin: 16,
    borderRadius: 8,
  },
  successText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#00AA00',
    textAlign: 'center',
  },
  errorSection: {
    backgroundColor: '#FFEBEE',
    padding: 24,
    alignItems: 'center',
    margin: 16,
    borderRadius: 8,
  },
  errorText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ff4444',
    marginBottom: 8,
    textAlign: 'center',
  },
  errorSubtext: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },
});

