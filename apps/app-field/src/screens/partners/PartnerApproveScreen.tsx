import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { partnerService } from '../../services/partner/partnerService';
import { colors } from '../../../lib/tokens';


export const PartnerApproveScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<any>();
  const route = useRoute<{ params: { partnerId: string } }>();
  const [loading, setLoading] = useState(false);
  const [notes, setNotes] = useState('');

  const handleApprove = async () => {
    try {
      setLoading(true);
      await partnerService.approvePartner(route.params.partnerId, notes);
      Alert.alert('نجح', 'تمت الموافقة على الشريك');
      navigation.goBack();
    } catch (error) {
      Alert.alert('خطأ', 'فشلت الموافقة على الشريك');
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async () => {
    if (!notes.trim()) {
      Alert.alert('خطأ', 'الرجاء إدخال سبب الرفض');
      return;
    }

    try {
      setLoading(true);
      await partnerService.rejectPartner(route.params.partnerId, notes);
      Alert.alert('نجح', 'تم رفض الشريك');
      navigation.goBack();
    } catch (error) {
      Alert.alert('خطأ', 'فشل رفض الشريك');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder="ملاحظات (اختياري)"
        value={notes}
        onChangeText={setNotes}
        multiline
      />
      <TouchableOpacity
        style={[styles.approveButton, loading && styles.buttonDisabled]}
        onPress={handleApprove}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>{t('partners.approve')}</Text>
        )}
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.rejectButton, loading && styles.buttonDisabled]}
        onPress={handleReject}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>{t('partners.reject')}</Text>
        )}
      </TouchableOpacity>
    </View>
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
    minHeight: 100,
  },
  approveButton: {
    backgroundColor: colors.semantic.success,
    padding: padding: spacing[4],
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: spacing[2],
  },
  rejectButton: {
    backgroundColor: colors.semantic.error,
    padding: padding: spacing[4],
    borderRadius: 8,
    alignItems: 'center',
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










