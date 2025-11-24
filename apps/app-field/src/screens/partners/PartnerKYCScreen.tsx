import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { useRoute } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { partnerService } from '../../services/partner/partnerService';
import { KYCRequest } from '../../types/partner';
import { colors } from '../../../lib/tokens';


export const PartnerKYCScreen: React.FC = () => {
  const { t } = useTranslation();
  const route = useRoute<{ params: { partnerId: string } }>();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<KYCRequest>({
    idNumber: '',
    idType: 'national_id',
  });

  const handleSubmit = async () => {
    if (!formData.idNumber) {
      Alert.alert('خطأ', 'الرجاء إدخال رقم الهوية');
      return;
    }

    try {
      setLoading(true);
      await partnerService.submitKYC(route.params.partnerId, formData);
      Alert.alert('نجح', 'تم إرسال معلومات التحقق');
    } catch (error) {
      Alert.alert('خطأ', 'فشل إرسال معلومات التحقق');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder="رقم الهوية"
        value={formData.idNumber}
        onChangeText={(text) => setFormData({ ...formData, idNumber: text })}
      />
      <TouchableOpacity
        style={[styles.button, loading && styles.buttonDisabled]}
        onPress={handleSubmit}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>{t('common.save')}</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.neutral.background,
    padding: padding: spacing[4],
  },
  input: {
    borderWidth: 1,
    borderColor: colors.neutral.border,
    borderRadius: 8,
    padding: padding: spacing[4],
    ...typography.textVariants.bodyLg,
    marginBottom: spacing[4],
    backgroundColor: '#fff',
  },
  button: {
    backgroundColor: colors.primary.main,
    padding: padding: spacing[4],
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#fff',
    ...typography.textVariants.subheadingMd,
    fontWeight: 'bold',
  },
});










