import React, { useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useKwdStore } from '../../store/kwdStore';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { ErrorView } from '../../components/common/ErrorView';
import { colors } from '../../../lib/tokens';


export const KwdDetailsScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute();
  const { jobId } = route.params as { jobId: string };
  const { selectedJob, jobsLoading, jobsError, fetchJobDetails, reportAbuse } =
    useKwdStore();

  useEffect(() => {
    fetchJobDetails(jobId);
  }, [jobId, fetchJobDetails]);

  const handleReportAbuse = () => {
    Alert.prompt(
      'الإبلاغ عن إساءة',
      'الرجاء إدخال سبب الإبلاغ',
      [
        { text: 'إلغاء', style: 'cancel' },
        {
          text: 'إرسال',
          onPress: async reason => {
            if (reason && reason.trim()) {
              try {
                await reportAbuse(jobId, {
                  reason: reason.trim(),
                });
                Alert.alert('نجح', 'تم إرسال البلاغ بنجاح');
              } catch (error: any) {
                Alert.alert('خطأ', error.message || 'فشل إرسال البلاغ');
              }
            }
          },
        },
      ],
      'plain-text',
    );
  };

  if (jobsLoading && !selectedJob) {
    return <LoadingSpinner message="جاري التحميل..." />;
  }

  if (jobsError) {
    return (
      <ErrorView message={jobsError} onRetry={() => fetchJobDetails(jobId)} />
    );
  }

  if (!selectedJob) {
    return null;
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.jobTitle}>{selectedJob.titleAr}</Text>
        <Text style={styles.jobEmployer}>{selectedJob.employerNameAr}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>الوصف</Text>
        <Text style={styles.description}>{selectedJob.descriptionAr}</Text>
      </View>

      {selectedJob.location && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>الموقع</Text>
          <Text style={styles.locationText}>
            {selectedJob.location.city}
            {selectedJob.location.region && `, ${selectedJob.location.region}`}
          </Text>
        </View>
      )}

      {selectedJob.salary && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>الراتب</Text>
          <Text style={styles.salaryText}>
            {selectedJob.salary.min && selectedJob.salary.max
              ? `${selectedJob.salary.min} - ${selectedJob.salary.max}`
              : selectedJob.salary.min
                ? `من ${selectedJob.salary.min}`
                : selectedJob.salary.max
                  ? `حتى ${selectedJob.salary.max}`
                  : 'راتب قابل للتفاوض'}{' '}
            {selectedJob.salary.currency}
          </Text>
        </View>
      )}

      {selectedJob.requirements && selectedJob.requirements.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>المتطلبات</Text>
          {selectedJob.requirements.map((req, index) => (
            <Text key={index} style={styles.requirementText}>
              • {req}
            </Text>
          ))}
        </View>
      )}

      {selectedJob.benefits && selectedJob.benefits.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>المزايا</Text>
          {selectedJob.benefits.map((benefit, index) => (
            <Text key={index} style={styles.benefitText}>
              • {benefit}
            </Text>
          ))}
        </View>
      )}

      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.button, styles.reportButton]}
          onPress={handleReportAbuse}>
          <Text style={styles.reportButtonText}>الإبلاغ عن إساءة</Text>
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
  jobTitle: {
    ...typography.textVariants.subheadingLg,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: spacing[2],
    textAlign: 'right',
  },
  jobEmployer: {
    ...typography.textVariants.bodyMd,
    color: colors.neutral.textSubtle,
    textAlign: 'right',
  },
  sectionTitle: {
    ...typography.textVariants.bodyLg,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 12,
    textAlign: 'right',
  },
  description: {
    ...typography.textVariants.bodyMd,
    color: colors.neutral.textSubtle,
    lineHeight: 22,
    textAlign: 'right',
  },
  locationText: {
    ...typography.textVariants.bodyMd,
    color: '#000',
    textAlign: 'right',
  },
  salaryText: {
    ...typography.textVariants.bodyLg,
    fontWeight: 'bold',
    color: colors.primary.main,
    textAlign: 'right',
  },
  requirementText: {
    ...typography.textVariants.bodyMd,
    color: colors.neutral.textSubtle,
    marginBottom: 4,
    textAlign: 'right',
    lineHeight: 20,
  },
  benefitText: {
    ...typography.textVariants.bodyMd,
    color: colors.neutral.textSubtle,
    marginBottom: 4,
    textAlign: 'right',
    lineHeight: 20,
  },
  actions: {
    padding: padding: spacing[4],
    paddingBottom: 32,
  },
  button: {
    padding: padding: spacing[4],
    borderRadius: 8,
    alignItems: 'center',
  },
  reportButton: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: colors.semantic.error,
  },
  reportButtonText: {
    color: colors.semantic.error,
    ...typography.textVariants.bodyMd,
  },
});












