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
    backgroundColor: '#f5f5f5',
  },
  section: {
    backgroundColor: '#fff',
    padding: 16,
    marginBottom: 12,
  },
  header: {
    marginBottom: 8,
  },
  typeBadge: {
    fontSize: 12,
    fontWeight: '600',
    color: '#0066CC',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    backgroundColor: '#E6F2FF',
    alignSelf: 'flex-start',
    marginBottom: 8,
  },
  reportTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
    textAlign: 'right',
  },
  imagesSection: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 16,
    gap: 8,
  },
  image: {
    width: 100,
    height: 100,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 12,
    textAlign: 'right',
  },
  description: {
    fontSize: 14,
    color: '#666',
    lineHeight: 22,
    textAlign: 'right',
  },
  locationText: {
    fontSize: 14,
    color: '#000',
    textAlign: 'right',
  },
  actions: {
    padding: 16,
    paddingBottom: 32,
  },
  button: {
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  matchesButton: {
    backgroundColor: '#0066CC',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
