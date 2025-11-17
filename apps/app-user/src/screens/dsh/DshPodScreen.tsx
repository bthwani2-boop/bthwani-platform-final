import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import {useNavigation, useRoute} from '@react-navigation/native';
import {useDshStore} from '../../store/dshStore';
import {LoadingSpinner} from '../../components/common/LoadingSpinner';

export const DshPodScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const {orderId} = route.params as {orderId: string};
  const {selectedOrder, fetchOrderDetails, verifyPoD, ordersLoading} =
    useDshStore();

  const [code, setCode] = useState('');
  const [verifying, setVerifying] = useState(false);

  React.useEffect(() => {
    if (!selectedOrder || selectedOrder.id !== orderId) {
      fetchOrderDetails(orderId);
    }
  }, [orderId, selectedOrder, fetchOrderDetails]);

  const handleVerify = async () => {
    if (!code.trim()) {
      Alert.alert('خطأ', 'الرجاء إدخال رمز إثبات التسليم');
      return;
    }

    setVerifying(true);
    try {
      await verifyPoD(orderId, code.trim());
      Alert.alert('نجح', 'تم التحقق من التسليم بنجاح', [
        {
          text: 'حسناً',
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (error: any) {
      Alert.alert('خطأ', error.message || 'فشل التحقق من التسليم');
    } finally {
      setVerifying(false);
    }
  };

  if (ordersLoading && !selectedOrder) {
    return <LoadingSpinner message="جاري التحميل..." />;
  }

  if (!selectedOrder) {
    return null;
  }

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>إثبات التسليم</Text>
          <Text style={styles.subtitle}>
            أدخل رمز إثبات التسليم المقدم من الكابتن
          </Text>
        </View>

        <View style={styles.inputSection}>
          <Text style={styles.inputLabel}>رمز إثبات التسليم</Text>
          <TextInput
            style={styles.codeInput}
            placeholder="أدخل الرمز"
            placeholderTextColor="#999"
            value={code}
            onChangeText={setCode}
            keyboardType="number-pad"
            maxLength={6}
            textAlign="center"
            autoFocus
          />
          <Text style={styles.hint}>
            الرمز مكون من 6 أرقام
          </Text>
        </View>

        <TouchableOpacity
          style={[
            styles.verifyButton,
            (!code.trim() || verifying) && styles.verifyButtonDisabled,
          ]}
          onPress={handleVerify}
          disabled={!code.trim() || verifying}>
          {verifying ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.verifyButtonText}>التحقق</Text>
          )}
        </TouchableOpacity>

        <View style={styles.infoSection}>
          <Text style={styles.infoTitle}>معلومات مهمة:</Text>
          <Text style={styles.infoText}>
            • تأكد من تلقي الطلب بالكامل قبل إدخال الرمز
          </Text>
          <Text style={styles.infoText}>
            • لا تشارك الرمز مع أي شخص آخر
          </Text>
          <Text style={styles.infoText}>
            • في حالة وجود مشكلة، اتصل بالدعم الفوري
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
  },
  header: {
    marginBottom: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
  },
  inputSection: {
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 12,
    textAlign: 'right',
  },
  codeInput: {
    borderWidth: 2,
    borderColor: '#0066CC',
    borderRadius: 12,
    padding: 20,
    fontSize: 32,
    fontWeight: 'bold',
    backgroundColor: '#fff',
    letterSpacing: 12,
    marginBottom: 8,
  },
  hint: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
  },
  verifyButton: {
    backgroundColor: '#0066CC',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 32,
  },
  verifyButtonDisabled: {
    opacity: 0.6,
  },
  verifyButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  infoSection: {
    backgroundColor: '#E6F2FF',
    padding: 16,
    borderRadius: 8,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#0066CC',
    marginBottom: 12,
    textAlign: 'right',
  },
  infoText: {
    fontSize: 13,
    color: '#333',
    marginBottom: 8,
    textAlign: 'right',
    lineHeight: 20,
  },
});

