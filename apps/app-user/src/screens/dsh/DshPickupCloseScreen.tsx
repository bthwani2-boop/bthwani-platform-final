import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useDshStore } from '../../store/dshStore';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { colors } from '../../../lib/tokens';


export const DshPickupCloseScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { orderId } = route.params as { orderId: string };
  const { selectedOrder, fetchOrderDetails, closePickup, ordersLoading } =
    useDshStore();

  const [code, setCode] = useState('');
  const [closing, setClosing] = useState(false);

  React.useEffect(() => {
    if (!selectedOrder || selectedOrder.id !== orderId) {
      fetchOrderDetails(orderId);
    }
  }, [orderId, selectedOrder, fetchOrderDetails]);

  const handleClose = async () => {
    if (!code.trim() || code.length !== 6) {
      Alert.alert('خطأ', 'الرجاء إدخال رمز مكون من 6 أرقام');
      return;
    }

    setClosing(true);
    try {
      await closePickup(orderId, code.trim());
      Alert.alert('نجح', 'تم إقفال الاستلام الذاتي بنجاح', [
        {
          text: 'حسناً',
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (error: any) {
      Alert.alert('خطأ', error.message || 'فشل إقفال الاستلام');
    } finally {
      setClosing(false);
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
          <Text style={styles.title}>إقفال الاستلام الذاتي</Text>
          <Text style={styles.subtitle}>
            أدخل رمز الاستلام المكون من 6 أرقام
          </Text>
        </View>

        <View style={styles.inputSection}>
          <Text style={styles.inputLabel}>رمز الاستلام</Text>
          <TextInput
            style={styles.codeInput}
            placeholder="000000"
            placeholderTextColor={colors.neutral.muted}
            value={code}
            onChangeText={setCode}
            keyboardType="number-pad"
            maxLength={6}
            textAlign="center"
            autoFocus
          />
          <Text style={styles.hint}>
            الرمز المكون من 6 أرقام موجود في المتجر
          </Text>
        </View>

        <TouchableOpacity
          style={[
            styles.closeButton,
            (code.length !== 6 || closing) && styles.closeButtonDisabled,
          ]}
          onPress={handleClose}
          disabled={code.length !== 6 || closing}>
          {closing ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.closeButtonText}>إقفال</Text>
          )}
        </TouchableOpacity>

        <View style={styles.infoSection}>
          <Text style={styles.infoTitle}>معلومات مهمة:</Text>
          <Text style={styles.infoText}>
            • احصل على الرمز من المتجر عند الاستلام
          </Text>
          <Text style={styles.infoText}>
            • تأكد من استلام جميع المنتجات قبل الإقفال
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
    backgroundColor: colors.neutral.background,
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
    ...typography.textVariants.headingLg,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: colors.neutral.textSubtle,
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
    borderColor: colors.semantic.success,
    borderRadius: 12,
    padding: 20,
    ...typography.textVariants.displayLg,
    fontWeight: 'bold',
    backgroundColor: '#fff',
    letterSpacing: 12,
    marginBottom: 8,
  },
  hint: {
    fontSize: 12,
    color: colors.neutral.muted,
    textAlign: 'center',
  },
  closeButton: {
    backgroundColor: colors.semantic.success,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 32,
  },
  closeButtonDisabled: {
    opacity: 0.6,
  },
  closeButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  infoSection: {
    backgroundColor: colors.semantic.successSurface,
    padding: 16,
    borderRadius: 8,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.semantic.success,
    marginBottom: 12,
    textAlign: 'right',
  },
  infoText: {
    ...typography.textVariants.bodySm,
    color: colors.neutral.text,
    marginBottom: 8,
    textAlign: 'right',
    lineHeight: 20,
  },
});












