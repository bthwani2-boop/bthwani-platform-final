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
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { partnerService } from '../../services/partner/partnerService';
import { PartnerIntakeRequest } from '../../types/partner';
import { colors } from '../../../lib/tokens';


export const PartnerIntakeScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<any>();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<PartnerIntakeRequest>({
    phoneNumber: '',
    name: '',
    email: '',
    businessName: '',
    businessType: '',
  });

  const handleSubmit = async () => {
    if (!formData.phoneNumber || !formData.name || !formData.businessName) {
      Alert.alert('خطأ', 'الرجاء إدخال جميع الحقول المطلوبة');
      return;
    }

    try {
      setLoading(true);
      const partner = await partnerService.createPartnerIntake(formData);
      navigation.navigate('PartnerDetails', { partnerId: partner.id });
    } catch (error) {
      Alert.alert('خطأ', 'فشل تسجيل الشريك');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder="رقم الهاتف"
        value={formData.phoneNumber}
        onChangeText={(text) => setFormData({ ...formData, phoneNumber: text })}
        keyboardType="phone-pad"
      />
      <TextInput
        style={styles.input}
        placeholder="الاسم"
        value={formData.name}
        onChangeText={(text) => setFormData({ ...formData, name: text })}
      />
      <TextInput
        style={styles.input}
        placeholder="البريد الإلكتروني"
        value={formData.email}
        onChangeText={(text) => setFormData({ ...formData, email: text })}
        keyboardType="email-address"
      />
      <TextInput
        style={styles.input}
        placeholder="اسم العمل"
        value={formData.businessName}
        onChangeText={(text) => setFormData({ ...formData, businessName: text })}
      />
      <TextInput
        style={styles.input}
        placeholder="نوع العمل"
        value={formData.businessType}
        onChangeText={(text) => setFormData({ ...formData, businessType: text })}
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










