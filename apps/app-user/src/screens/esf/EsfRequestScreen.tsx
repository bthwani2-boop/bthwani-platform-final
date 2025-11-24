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
import { useEsfStore } from '../../store/esfStore';
import { CreateRequestRequest } from '../../types/esf';
import { colors } from '../../../lib/tokens';


export const EsfRequestScreen: React.FC = () => {
  const navigation = useNavigation();
  const { createRequest, requestsLoading } = useEsfStore();
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState<CreateRequestRequest>({
    bloodType: '',
    quantity: 1,
    urgency: 'medium',
    location: {
      city: '',
      region: '',
    },
  });

  const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  const handleSubmit = async () => {
    if (!formData.bloodType) {
      Alert.alert('خطأ', 'الرجاء اختيار فصيلة الدم');
      return;
    }
    if (formData.quantity <= 0) {
      Alert.alert('خطأ', 'الكمية يجب أن تكون أكبر من صفر');
      return;
    }

    setSubmitting(true);
    try {
      await createRequest(formData);
      Alert.alert('نجح', 'تم إنشاء طلب التبرع بنجاح', [
        {
          text: 'حسناً',
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (error: any) {
      Alert.alert('خطأ', error.message || 'فشل إنشاء طلب التبرع');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>إنشاء طلب تبرع دم</Text>

        <Text style={styles.label}>فصيلة الدم *</Text>
        <View style={styles.bloodTypesGrid}>
          {bloodTypes.map(type => (
            <TouchableOpacity
              key={type}
              style={[
                styles.bloodTypeButton,
                formData.bloodType === type && styles.bloodTypeButtonSelected,
              ]}
              onPress={() => setFormData({ ...formData, bloodType: type })}>
              <Text
                style={[
                  styles.bloodTypeText,
                  formData.bloodType === type && styles.bloodTypeTextSelected,
                ]}>
                {type}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>الكمية (وحدات) *</Text>
        <TextInput
          style={styles.input}
          placeholder="1"
          placeholderTextColor={colors.neutral.muted}
          value={
            formData.quantity && formData.quantity > 0
              ? formData.quantity.toString()
              : ''
          }
          onChangeText={text => {
            const quantity = parseInt(text) || 0;
            setFormData({ ...formData, quantity });
          }}
          keyboardType="number-pad"
          textAlign="right"
        />

        <Text style={styles.label}>الأولوية</Text>
        <View style={styles.urgencyButtons}>
          {(['low', 'medium', 'high', 'critical'] as const).map(urgency => (
            <TouchableOpacity
              key={urgency}
              style={[
                styles.urgencyButton,
                formData.urgency === urgency && styles.urgencyButtonSelected,
              ]}
              onPress={() => setFormData({ ...formData, urgency })}>
              <Text
                style={[
                  styles.urgencyButtonText,
                  formData.urgency === urgency &&
                    styles.urgencyButtonTextSelected,
                ]}>
                {urgency === 'low'
                  ? 'منخفضة'
                  : urgency === 'medium'
                    ? 'متوسطة'
                    : urgency === 'high'
                      ? 'عالية'
                      : 'حرجة'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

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

        <Text style={styles.label}>ملاحظات (اختياري)</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="أضف ملاحظات..."
          placeholderTextColor={colors.neutral.muted}
          value={formData.notesAr || ''}
          onChangeText={text => setFormData({ ...formData, notesAr: text })}
          multiline
          numberOfLines={4}
          textAlign="right"
          textAlignVertical="top"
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
  bloodTypesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: spacing[4],
  },
  bloodTypeButton: {
    width: '22%',
    padding: padding: spacing[3],
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.neutral.border,
    backgroundColor: colors.neutral.backgroundAlt,
    alignItems: 'center',
  },
  bloodTypeButtonSelected: {
    borderColor: colors.semantic.error,
    backgroundColor: colors.semantic.errorSurface,
  },
  bloodTypeText: {
    ...typography.textVariants.bodyMd,
    color: colors.neutral.textSubtle,
    fontWeight: '600',
  },
  bloodTypeTextSelected: {
    color: colors.semantic.error,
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
    minHeight: 100,
    textAlignVertical: 'top',
  },
  urgencyButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: spacing[4],
  },
  urgencyButton: {
    flex: 1,
    minWidth: '45%',
    padding: padding: spacing[3],
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.neutral.border,
    backgroundColor: colors.neutral.backgroundAlt,
    alignItems: 'center',
  },
  urgencyButtonSelected: {
    borderColor: colors.primary.main,
    backgroundColor: colors.primary.surface,
  },
  urgencyButtonText: {
    ...typography.textVariants.bodyMd,
    color: colors.neutral.textSubtle,
  },
  urgencyButtonTextSelected: {
    color: colors.primary.main,
    fontWeight: '600',
  },
  actions: {
    padding: padding: spacing[4],
    paddingBottom: 32,
  },
  submitButton: {
    backgroundColor: colors.semantic.error,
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












