import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useMrfStore } from '../../store/mrfStore';
import { MrfMatch } from '../../types/mrf';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import { colors } from '../../../lib/tokens';


export const MrfMatchesScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute();
  const { reportId } = route.params as { reportId: string };
  const { matches, matchesLoading, fetchMatches } = useMrfStore();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchMatches(reportId);
  }, [reportId, fetchMatches]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchMatches(reportId);
    setRefreshing(false);
  };

  const handleMatchPress = (match: MrfMatch) => {
    navigation.navigate('MrfMatchDetails', { matchId: match.id });
  };

  const renderMatch = ({ item }: { item: MrfMatch }) => (
    <TouchableOpacity
      style={styles.matchCard}
      onPress={() => handleMatchPress(item)}>
      <View style={styles.matchInfo}>
        <Text style={styles.matchTitle} numberOfLines={2}>
          {item.matchedReport.titleAr}
        </Text>
        <Text style={styles.matchType}>
          {item.matchedReport.type === 'lost' ? 'مفقود' : 'عثور'}
        </Text>
        {item.confidence && (
          <Text style={styles.confidenceText}>
            نسبة التطابق: {Math.round(item.confidence * 100)}%
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );

  if (matchesLoading && matches.length === 0) {
    return <LoadingSpinner message="جاري تحميل التطابقات..." />;
  }

  if (matches.length === 0) {
    return (
      <View style={styles.container}>
        <EmptyState
          title="لا توجد تطابقات"
          message="لم يتم العثور على تطابقات لهذا البلاغ"
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={matches}
        renderItem={renderMatch}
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
  matchCard: {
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
  matchInfo: {
    flex: 1,
  },
  matchTitle: {
    ...typography.textVariants.bodyLg,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
    textAlign: 'right',
  },
  matchType: {
    ...typography.textVariants.caption,
    color: colors.neutral.textSubtle,
    marginBottom: 4,
    textAlign: 'right',
  },
  confidenceText: {
    ...typography.textVariants.caption,
    color: colors.primary.main,
    fontWeight: '600',
    textAlign: 'right',
  },
});












