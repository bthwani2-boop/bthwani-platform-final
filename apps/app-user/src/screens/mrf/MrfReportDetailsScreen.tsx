import React, { useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Image,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useMrfStore } from '../../store/mrfStore';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { ErrorView } from '../../components/common/ErrorView';
import { colors } from '../../../lib/tokens';


export const MrfReportDetailsScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute();
  const { reportId } = route.params as { reportId: string };
  const {
    selectedReport,
    reportsLoading,
    reportsError,
    fetchReportDetails,
    fetchMatches,
  } = useMrfStore();

  useEffect(() => {
    fetchReportDetails(reportId);
    fetchMatches(reportId);
  }, [reportId, fetchReportDetails, fetchMatches]);

  const handleViewMatches = () => {
    navigation.navigate('MrfMatches', { reportId });
  };

  if (reportsLoading && !selectedReport) {
    return <LoadingSpinner message="جاري التحميل..." />;
  }

  if (reportsError) {
    return (
      <ErrorView
        message={reportsError}
        onRetry={() => fetchReportDetails(reportId)}
      />
    );
  }

  if (!selectedReport) {
    return null;
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <View style={styles.header}>
          <Text style={styles.typeBadge}>
            {selectedReport.type === 'lost' ? 'مفقود' : 'عثور'}
          </Text>
          <Text style={styles.reportTitle}>{selectedReport.titleAr}</Text>
        </View>
      </View>

      {selectedReport.images && selectedReport.images.length > 0 && (
        <View style={styles.imagesSection}>
          {selectedReport.images.map((image, index) => (
            <Image
              key={index}
              source={{ uri: image }}
              style={styles.image}
              resizeMode="cover"
            />
          ))}
        </View>
      )}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>الوصف</Text>
        <Text style={styles.description}>{selectedReport.descriptionAr}</Text>
      </View>

      {selectedReport.location && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>الموقع</Text>
          <Text style={styles.locationText}>
            {selectedReport.location.city}
            {selectedReport.location.region &&
              `, ${selectedReport.location.region}`}
            {selectedReport.location.address &&
              ` - ${selectedReport.location.address}`}
          </Text>
        </View>
      )}

      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.button, styles.matchesButton]}
          onPress={handleViewMatches}>
          <Text style={styles.buttonText}>عرض التطابقات</Text>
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
  header: {
    marginBottom: spacing[2],
  },
  typeBadge: {
    ...typography.textVariants.caption,
    fontWeight: '600',
    color: colors.primary.main,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    backgroundColor: colors.primary.surface,
    alignSelf: 'flex-start',
    marginBottom: spacing[2],
  },
  reportTitle: {
    ...typography.textVariants.subheadingLg,
    fontWeight: 'bold',
    color: '#000',
    textAlign: 'right',
  },
  imagesSection: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: padding: spacing[4],
    gap: 8,
  },
  image: {
    width: 100,
    height: 100,
    borderRadius: 8,
    backgroundColor: colors.neutral.surface,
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
  actions: {
    padding: padding: spacing[4],
    paddingBottom: 32,
  },
  button: {
    padding: padding: spacing[4],
    borderRadius: 8,
    alignItems: 'center',
  },
  matchesButton: {
    backgroundColor: colors.primary.main,
  },
  buttonText: {
    color: '#fff',
    ...typography.textVariants.bodyLg,
    fontWeight: '600',
  },
});












