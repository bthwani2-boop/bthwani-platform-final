import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useMrfStore } from '../../store/mrfStore';
import { MrfReport } from '../../types/mrf';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { ErrorView } from '../../components/common/ErrorView';
import { EmptyState } from '../../components/common/EmptyState';
import { colors } from '../../../lib/tokens';


export const MrfReportsScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { reports, reportsLoading, reportsError, fetchReports } = useMrfStore();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchReports();
    setRefreshing(false);
  };

  const handleReportPress = (report: MrfReport) => {
    navigation.navigate('MrfReportDetails', { reportId: report.id });
  };

  const getTypeText = (type: string): string => {
    return type === 'lost' ? 'مفقود' : 'عثور';
  };

  const renderReport = ({ item }: { item: MrfReport }) => (
    <TouchableOpacity
      style={styles.reportCard}
      onPress={() => handleReportPress(item)}>
      <View style={styles.reportInfo}>
        <View style={styles.reportHeader}>
          <Text style={styles.reportType}>{getTypeText(item.type)}</Text>
          <View
            style={[
              styles.statusBadge,
              item.status === 'matched' && styles.statusBadgeMatched,
              item.status === 'claimed' && styles.statusBadgeClaimed,
            ]}>
            <Text
              style={[
                styles.statusText,
                item.status === 'matched' && styles.statusTextMatched,
                item.status === 'claimed' && styles.statusTextClaimed,
              ]}>
              {item.status === 'active'
                ? 'نشط'
                : item.status === 'matched'
                  ? 'مطابق'
                  : item.status === 'claimed'
                    ? 'مطالب به'
                    : 'مغلق'}
            </Text>
          </View>
        </View>
        <Text style={styles.reportTitle} numberOfLines={2}>
          {item.titleAr}
        </Text>
        {item.location && (
          <Text style={styles.reportLocation}>
            {item.location.city}
            {item.location.region && `, ${item.location.region}`}
          </Text>
        )}
        <Text style={styles.reportDate}>
          {new Date(item.createdAt).toLocaleDateString('ar-YE')}
        </Text>
      </View>
    </TouchableOpacity>
  );

  if (reportsLoading && reports.length === 0) {
    return <LoadingSpinner message="جاري تحميل البلاغات..." />;
  }

  if (reportsError && reports.length === 0) {
    return <ErrorView message={reportsError} onRetry={fetchReports} />;
  }

  if (reports.length === 0) {
    return (
      <View style={styles.container}>
        <EmptyState
          title="لا توجد بلاغات"
          message="لم تقم بإنشاء أي بلاغات بعد"
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={reports}
        renderItem={renderReport}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.neutral.background,
  },
  listContainer: {
    padding: padding: spacing[4],
  },
  reportCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: padding: spacing[4],
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  reportInfo: {
    flex: 1,
  },
  reportHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing[2],
  },
  reportType: {
    ...typography.textVariants.caption,
    fontWeight: '600',
    color: colors.primary.main,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    backgroundColor: colors.primary.surface,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    backgroundColor: colors.neutral.surface,
  },
  statusBadgeMatched: {
    backgroundColor: colors.semantic.warningSurface,
  },
  statusBadgeClaimed: {
    backgroundColor: colors.semantic.successSurface,
  },
  statusText: {
    ...typography.textVariants.micro,
    color: colors.neutral.textSubtle,
    fontWeight: '600',
  },
  statusTextMatched: {
    color: colors.semantic.warning,
  },
  statusTextClaimed: {
    color: colors.semantic.success,
  },
  reportTitle: {
    ...typography.textVariants.bodyLg,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
    textAlign: 'right',
  },
  reportLocation: {
    ...typography.textVariants.caption,
    color: colors.neutral.textSubtle,
    marginBottom: 4,
    textAlign: 'right',
  },
  reportDate: {
    ...typography.textVariants.captionXs,
    color: colors.neutral.muted,
    textAlign: 'right',
  },
});












