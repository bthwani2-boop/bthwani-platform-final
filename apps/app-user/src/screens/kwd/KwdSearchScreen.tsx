import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useKwdStore } from '../../store/kwdStore';
import { KwdJob } from '../../types/kwd';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { ErrorView } from '../../components/common/ErrorView';
import { EmptyState } from '../../components/common/EmptyState';
import { colors } from '../../../lib/tokens';


export const KwdSearchScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { jobs, jobsLoading, jobsError, searchJobs } = useKwdStore();
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      return;
    }
    await searchJobs(searchQuery.trim());
  };

  const handleJobPress = (job: KwdJob) => {
    navigation.navigate('KwdDetails', { jobId: job.id });
  };

  const renderJob = ({ item }: { item: KwdJob }) => (
    <TouchableOpacity
      style={styles.jobCard}
      onPress={() => handleJobPress(item)}>
      <View style={styles.jobInfo}>
        <Text style={styles.jobTitle} numberOfLines={2}>
          {item.titleAr}
        </Text>
        <Text style={styles.jobEmployer}>{item.employerNameAr}</Text>
        {item.location && (
          <Text style={styles.jobLocation}>
            {item.location.city}
            {item.location.region && `, ${item.location.region}`}
          </Text>
        )}
        {item.salary && (
          <Text style={styles.jobSalary}>
            {item.salary.min && item.salary.max
              ? `${item.salary.min} - ${item.salary.max}`
              : item.salary.min
                ? `من ${item.salary.min}`
                : item.salary.max
                  ? `حتى ${item.salary.max}`
                  : 'راتب قابل للتفاوض'}{' '}
            {item.salary.currency}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.searchSection}>
        <TextInput
          style={styles.searchInput}
          placeholder="ابحث عن وظيفة..."
          placeholderTextColor={colors.neutral.muted}
          value={searchQuery}
          onChangeText={setSearchQuery}
          onSubmitEditing={handleSearch}
          returnKeyType="search"
          textAlign="right"
        />
        <TouchableOpacity
          style={styles.searchButton}
          onPress={handleSearch}
          disabled={jobsLoading || !searchQuery.trim()}>
          <Text style={styles.searchButtonText}>بحث</Text>
        </TouchableOpacity>
      </View>

      {jobsLoading && <LoadingSpinner message="جاري البحث..." />}

      {jobsError && <ErrorView message={jobsError} onRetry={handleSearch} />}

      {!jobsLoading &&
        !jobsError &&
        jobs.length === 0 &&
        searchQuery.trim() && (
          <EmptyState
            title="لا توجد نتائج"
            message="لم يتم العثور على وظائف تطابق البحث"
          />
        )}

      {!jobsLoading && !jobsError && searchQuery.trim() === '' && (
        <EmptyState title="ابدأ البحث" message="اكتب كلمة البحث في الأعلى" />
      )}

      {!jobsLoading && !jobsError && jobs.length > 0 && (
        <FlatList
          data={jobs}
          renderItem={renderJob}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContainer}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.neutral.background,
  },
  searchSection: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    padding: padding: spacing[4],
    borderBottomWidth: 1,
    borderBottomColor: colors.neutral.surface,
    gap: 12,
  },
  searchInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.neutral.border,
    borderRadius: 8,
    padding: padding: spacing[3],
    ...typography.textVariants.bodyMd,
    backgroundColor: colors.neutral.backgroundAlt,
    textAlign: 'right',
  },
  searchButton: {
    backgroundColor: colors.primary.main,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    justifyContent: 'center',
  },
  searchButtonText: {
    color: '#fff',
    ...typography.textVariants.bodyMd,
    fontWeight: '600',
  },
  listContainer: {
    padding: padding: spacing[4],
  },
  jobCard: {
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
  jobInfo: {
    flex: 1,
  },
  jobTitle: {
    ...typography.textVariants.bodyLg,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
    textAlign: 'right',
  },
  jobEmployer: {
    ...typography.textVariants.bodyMd,
    color: colors.neutral.textSubtle,
    marginBottom: 4,
    textAlign: 'right',
  },
  jobLocation: {
    ...typography.textVariants.caption,
    color: colors.neutral.muted,
    marginBottom: 4,
    textAlign: 'right',
  },
  jobSalary: {
    ...typography.textVariants.bodyMd,
    fontWeight: '600',
    color: colors.primary.main,
    textAlign: 'right',
  },
});












