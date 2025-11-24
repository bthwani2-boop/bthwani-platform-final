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
import { useKwdStore } from '../../store/kwdStore';
import { CreateJobRequest } from '../../types/kwd';
import { colors } from '../../../lib/tokens';


export const KwdCreateScreen: React.FC = () => {
  const navigation = useNavigation();
  const { createJob, jobsLoading } = useKwdStore();
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState<CreateJobRequest>({
    title: '',
    titleAr: '',
    description: '',
    descriptionAr: '',
    location: {
      city: '',
      region: '',
    },
    salary: {
      currency: 'YER',
    },
  });

  const handleSubmit = async () => {
    if (!formData.titleAr.trim()) {
      Alert.alert('خطأ', 'الرجاء إدخال عنوان الوظيفة');
      return;
    }
    if (!formData.descriptionAr.trim()) {
      Alert.alert('خطأ', 'الرجاء إدخال وصف الوظيفة');
      return;
    }

    setSubmitting(true);
    try {
      await createJob(formData);
      Alert.alert('نجح', 'تم إنشاء إعلان الوظيفة بنجاح', [
        {
          text: 'حسناً',
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (error: any) {
      Alert.alert('خطأ', error.message || 'فشل إنشاء إعلان الوظيفة');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>إنشاء إعلان وظيفة</Text>

        <Text style={styles.label}>العنوان (عربي) *</Text>
        <TextInput
          style={styles.input}
          placeholder="أدخل عنوان الوظيفة"
          placeholderTextColor={colors.neutral.muted}
          value={formData.titleAr}
          onChangeText={text => setFormData({ ...formData, titleAr: text })}
          textAlign="right"
        />

        <Text style={styles.label}>الوصف (عربي) *</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="أدخل وصف الوظيفة"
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

        <Text style={styles.label}>المدينة</Text>
        <TextInput
          style={styles.input}
          placeholder="المدينة"
          placeholderTextColor={colors.neutral.muted}
          value={formData.location?.city || ''}
          onChangeText={text =>
            setFormData({
              ...formData,
              location: {
                ...formData.location,
                city: text,
                region: formData.location?.region || '',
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
          value={formData.location?.region || ''}
          onChangeText={text =>
            setFormData({
              ...formData,
              location: {
                ...formData.location,
                city: formData.location?.city || '',
                region: text,
              },
            })
          }
          textAlign="right"
        />

        <Text style={styles.label}>الراتب الأدنى</Text>
        <TextInput
          style={styles.input}
          placeholder="0"
          placeholderTextColor={colors.neutral.muted}
          value={
            formData.salary?.min && formData.salary.min > 0
              ? formData.salary.min.toString()
              : ''
          }
          onChangeText={text => {
            const min = parseFloat(text) || 0;
            setFormData({
              ...formData,
              salary: {
                ...formData.salary,
                min: min > 0 ? min : undefined,
                currency: formData.salary?.currency || 'YER',
              },
            });
          }}
          keyboardType="decimal-pad"
          textAlign="right"
        />

        <Text style={styles.label}>الراتب الأعلى</Text>
        <TextInput
          style={styles.input}
          placeholder="0"
          placeholderTextColor={colors.neutral.muted}
          value={
            formData.salary?.max && formData.salary.max > 0
              ? formData.salary.max.toString()
              : ''
          }
          onChangeText={text => {
            const max = parseFloat(text) || 0;
            setFormData({
              ...formData,
              salary: {
                ...formData.salary,
                max: max > 0 ? max : undefined,
                currency: formData.salary?.currency || 'YER',
              },
            });
          }}
          keyboardType="decimal-pad"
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
            <Text style={styles.submitButtonText}>إنشاء الإعلان</Text>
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












