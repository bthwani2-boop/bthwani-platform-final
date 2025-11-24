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


export const DshPodScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { orderId } = route.params as { orderId: string };
  const { selectedOrder, fetchOrderDetails, verifyPoD, ordersLoading } =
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
            placeholderTextColor={colors.neutral.muted}
            value={code}
            onChangeText={setCode}
            keyboardType="number-pad"
            maxLength={6}
            textAlign="center"
            autoFocus
          />
          <Text style={styles.hint}>الرمز مكون من 6 أرقام</Text>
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
          <Text style={styles.infoText}>• لا تشارك الرمز مع أي شخص آخر</Text>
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
    padding: padding: spacing[6],
    justifyContent: 'center',
  },
  header: {
    marginBottom: spacing[8],
  },
  title: {
    ...typography.textVariants.headingLg,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: spacing[2],
    textAlign: 'center',
  },
  subtitle: {
    ...typography.textVariants.bodyLg,
    color: colors.neutral.textSubtle,
    textAlign: 'center',
    lineHeight: 24,
  },
  inputSection: {
    marginBottom: spacing[6],
  },
  inputLabel: {
    ...typography.textVariants.bodyLg,
    fontWeight: '600',
    color: '#000',
    marginBottom: 12,
    textAlign: 'right',
  },
  codeInput: {
    borderWidth: 2,
    borderColor: colors.primary.main,
    borderRadius: 12,
    padding: padding: spacing[5],
    ...typography.textVariants.displayLg,
    fontWeight: 'bold',
    backgroundColor: '#fff',
    letterSpacing: 12,
    marginBottom: spacing[2],
  },
  hint: {
    ...typography.textVariants.caption,
    color: colors.neutral.muted,
    textAlign: 'center',
  },
  verifyButton: {
    backgroundColor: colors.primary.main,
    padding: padding: spacing[4],
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: spacing[8],
  },
  verifyButtonDisabled: {
    opacity: 0.6,
  },
  verifyButtonText: {
    color: '#fff',
    ...typography.textVariants.subheadingMd,
    fontWeight: '600',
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
});












