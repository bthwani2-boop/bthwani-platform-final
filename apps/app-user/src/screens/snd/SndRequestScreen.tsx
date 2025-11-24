import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSndStore } from '../../store/sndStore';
import { CreateRequestRequest, RequestType } from '../../types/snd';
import { colors } from '../../../lib/tokens';


export const SndRequestScreen: React.FC = () => {
  const navigation = useNavigation();
  const { createRequest, requestsLoading } = useSndStore();
  const [submitting, setSubmitting] = useState(false);
  const [requestType, setRequestType] = useState<RequestType>('instant');

  const [formData, setFormData] = useState<CreateRequestRequest>({
    type: 'instant',
    title: '',
    titleAr: '',
    description: '',
    descriptionAr: '',
    location: {
      address: '',
      addressAr: '',
      city: '',
      region: '',
    },
  });

  const handleSubmit = async () => {
    if (!formData.titleAr.trim()) {
      Alert.alert('خطأ', 'الرجاء إدخال العنوان');
      return;
    }
    if (!formData.descriptionAr.trim()) {
      Alert.alert('خطأ', 'الرجاء إدخال الوصف');
      return;
    }
    if (!formData.location.addressAr.trim()) {
      Alert.alert('خطأ', 'الرجاء إدخال العنوان');
      return;
    }

    setSubmitting(true);
    try {
      const request = { ...formData, type: requestType };
      await createRequest(request);
      Alert.alert('نجح', 'تم إنشاء طلب المساعدة بنجاح', [
        {
          text: 'حسناً',
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (error: any) {
      Alert.alert('خطأ', error.message || 'فشل إنشاء طلب المساعدة');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>إنشاء طلب مساعدة</Text>

        <Text style={styles.label}>نوع الطلب *</Text>
        <View style={styles.typeButtons}>
          <TouchableOpacity
            style={[
              styles.typeButton,
              requestType === 'instant' && styles.typeButtonSelected,
            ]}
            onPress={() => setRequestType('instant')}>
            <Text
              style={[
                styles.typeButtonText,
                requestType === 'instant' && styles.typeButtonTextSelected,
              ]}>
              فوري
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.typeButton,
              requestType === 'scheduled' && styles.typeButtonSelected,
            ]}
            onPress={() => setRequestType('scheduled')}>
            <Text
              style={[
                styles.typeButtonText,
                requestType === 'scheduled' && styles.typeButtonTextSelected,
              ]}>
              مجدول
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.label}>العنوان (عربي) *</Text>
        <TextInput
          style={styles.input}
          placeholder="أدخل عنوان الطلب"
          placeholderTextColor={colors.neutral.muted}
          value={formData.titleAr}
          onChangeText={text => setFormData({ ...formData, titleAr: text })}
          textAlign="right"
        />

        <Text style={styles.label}>الوصف (عربي) *</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="أدخل وصف الطلب"
          placeholderTextColor={colors.neutral.muted}
          value={formData.descriptionAr}
          onChangeText={text =>
            setFormData({ ...formData, descriptionAr: text })
          }
          multiline
          numberOfLines={6}
          textAlign="right"
          textAlignVertical="top"
        />

        <Text style={styles.label}>عنوان الموقع (عربي) *</Text>
        <TextInput
          style={styles.input}
          placeholder="أدخل عنوان الموقع"
          placeholderTextColor={colors.neutral.muted}
          value={formData.location.addressAr}
          onChangeText={text =>
            setFormData({
              ...formData,
              location: {
                ...formData.location,
                addressAr: text,
                address: formData.location.address || text,
              },
            })
          }
          textAlign="right"
        />

        <Text style={styles.label}>المدينة</Text>
        <TextInput
          style={styles.input}
          placeholder="المدينة"
          placeholderTextColor={colors.neutral.muted}
          value={formData.location.city}
          onChangeText={text =>
            setFormData({
              ...formData,
              location: {
                ...formData.location,
                city: text,
              },
            })
          }
          textAlign="right"
        />

        <Text style={styles.label}>المنطقة</Text>
        <TextInput
          style={styles.input}
          placeholder="المنطقة"
          placeholderTextColor={colors.neutral.muted}
          value={formData.location.region}
          onChangeText={text =>
            setFormData({
              ...formData,
              location: {
                ...formData.location,
                region: text,
              },
            })
          }
          textAlign="right"
        />
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={[
            styles.submitButton,
            submitting && styles.submitButtonDisabled,
          ]}
          onPress={handleSubmit}
          disabled={submitting}>
          {submitting ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.submitButtonText}>إنشاء الطلب</Text>
          )}
        </TouchableOpacity>
      </View>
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
  label: {
    ...typography.textVariants.bodyMd,
    fontWeight: '600',
    color: '#000',
    marginBottom: spacing[2],
    marginTop: 12,
    textAlign: 'right',
  },
  typeButtons: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: spacing[4],
  },
  typeButton: {
    flex: 1,
    padding: padding: spacing[3],
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.neutral.border,
    backgroundColor: colors.neutral.backgroundAlt,
    alignItems: 'center',
  },
  typeButtonSelected: {
    borderColor: colors.primary.main,
    backgroundColor: colors.primary.surface,
  },
  typeButtonText: {
    ...typography.textVariants.bodyMd,
    color: colors.neutral.textSubtle,
  },
  typeButtonTextSelected: {
    color: colors.primary.main,
    fontWeight: '600',
  },
  input: {
    borderWidth: 1,
    borderColor: colors.neutral.border,
    borderRadius: 8,
    padding: padding: spacing[3],
    ...typography.textVariants.bodyMd,
    backgroundColor: colors.neutral.backgroundAlt,
    textAlign: 'right',
  },
  textArea: {
    minHeight: 120,
    textAlignVertical: 'top',
  },
  actions: {
    padding: padding: spacing[4],
    paddingBottom: 32,
  },
  submitButton: {
    backgroundColor: colors.primary.main,
    padding: padding: spacing[4],
    borderRadius: 8,
    alignItems: 'center',
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: '#fff',
    ...typography.textVariants.bodyLg,
    fontWeight: '600',
  },
});












