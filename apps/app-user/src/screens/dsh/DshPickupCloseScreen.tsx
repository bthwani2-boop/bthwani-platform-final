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
    borderColor: colors.semantic.success,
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
  closeButton: {
    backgroundColor: colors.semantic.success,
    padding: padding: spacing[4],
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: spacing[8],
  },
  closeButtonDisabled: {
    opacity: 0.6,
  },
  closeButtonText: {
    color: '#fff',
    ...typography.textVariants.subheadingMd,
    fontWeight: '600',
  },
  infoSection: {
    backgroundColor: colors.semantic.successSurface,
    padding: padding: spacing[4],
    borderRadius: 8,
  },
  infoTitle: {
    ...typography.textVariants.bodyMd,
    fontWeight: 'bold',
    color: colors.semantic.success,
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












