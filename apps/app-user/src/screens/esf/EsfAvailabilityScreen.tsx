import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useEsfStore } from '../../store/esfStore';
import { UpdateAvailabilityRequest } from '../../types/esf';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { colors } from '../../../lib/tokens';


export const EsfAvailabilityScreen: React.FC = () => {
  const {
    availability,
    availabilityLoading,
    fetchAvailability,
    updateAvailability,
  } = useEsfStore();
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<'available' | 'unavailable' | 'busy'>(
    'unavailable',
  );

  useEffect(() => {
    fetchAvailability();
  }, [fetchAvailability]);

  useEffect(() => {
    if (availability) {
      setStatus(availability.status as any);
    }
  }, [availability]);

  const handleUpdate = async () => {
    setSubmitting(true);
    try {
      const request: UpdateAvailabilityRequest = {
        status,
      };
      await updateAvailability(request);
      Alert.alert('نجح', 'تم تحديث حالة التوفر بنجاح');
    } catch (error: any) {
      Alert.alert('خطأ', error.message || 'فشل تحديث حالة التوفر');
    } finally {
      setSubmitting(false);
    }
  };

  if (availabilityLoading && !availability) {
    return <LoadingSpinner message="جاري التحميل..." />;
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>حالة التوفر للتبرع</Text>
        <Text style={styles.sectionDescription}>حدد حالتك كمتبرع بالدم</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>الحالة *</Text>
        <View style={styles.statusButtons}>
          <TouchableOpacity
            style={[
              styles.statusButton,
              status === 'available' && styles.statusButtonSelected,
            ]}
            onPress={() => setStatus('available')}>
            <Text
              style={[
                styles.statusButtonText,
                status === 'available' && styles.statusButtonTextSelected,
              ]}>
              متاح
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.statusButton,
              status === 'unavailable' && styles.statusButtonSelected,
            ]}
            onPress={() => setStatus('unavailable')}>
            <Text
              style={[
                styles.statusButtonText,
                status === 'unavailable' && styles.statusButtonTextSelected,
              ]}>
              غير متاح
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.statusButton,
              status === 'busy' && styles.statusButtonSelected,
            ]}
            onPress={() => setStatus('busy')}>
            <Text
              style={[
                styles.statusButtonText,
                status === 'busy' && styles.statusButtonTextSelected,
              ]}>
              مشغول
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={[
            styles.submitButton,
            submitting && styles.submitButtonDisabled,
          ]}
          onPress={handleUpdate}
          disabled={submitting}>
          {submitting ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.submitButtonText}>حفظ التغييرات</Text>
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
    padding: 16,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 8,
    textAlign: 'right',
  },
  sectionDescription: {
    fontSize: 14,
    color: colors.neutral.textSubtle,
    textAlign: 'right',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
    marginBottom: 12,
    textAlign: 'right',
  },
  statusButtons: {
    gap: 12,
  },
  statusButton: {
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.neutral.border,
    backgroundColor: colors.neutral.backgroundAlt,
    alignItems: 'center',
  },
  statusButtonSelected: {
    borderColor: colors.semantic.error,
    backgroundColor: colors.semantic.errorSurface,
  },
  statusButtonText: {
    fontSize: 14,
    color: colors.neutral.textSubtle,
  },
  statusButtonTextSelected: {
    color: colors.semantic.error,
    fontWeight: '600',
  },
  actions: {
    padding: 16,
    paddingBottom: 32,
  },
  submitButton: {
    backgroundColor: colors.semantic.error,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});












