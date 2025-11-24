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
import { useEsfStore } from '../../store/esfStore';
import { EsfMatch } from '../../types/esf';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import { colors } from '../../../lib/tokens';


export const EsfMatchesScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { matches, matchesLoading, fetchMatches, selectMatch } = useEsfStore();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchMatches();
  }, [fetchMatches]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchMatches();
    setRefreshing(false);
  };

  const handleMatchPress = async (match: EsfMatch) => {
    await selectMatch(match.id);
    navigation.navigate('EsfChat', { matchId: match.id });
  };

  const renderMatch = ({ item }: { item: EsfMatch }) => (
    <TouchableOpacity
      style={styles.matchCard}
      onPress={() => handleMatchPress(item)}>
      <View style={styles.matchInfo}>
        <View style={styles.matchHeader}>
          <Text style={styles.donorName}>{item.donorNameAr}</Text>
          <Text style={styles.bloodType}>{item.bloodType}</Text>
        </View>
        {item.location && (
          <Text style={styles.matchLocation}>
            {item.location.city}
            {item.location.region && `, ${item.location.region}`}
          </Text>
        )}
        <View style={styles.matchFooter}>
          <View
            style={[
              styles.availabilityBadge,
              item.availability === 'available' &&
                styles.availabilityBadgeAvailable,
              item.availability === 'unavailable' &&
                styles.availabilityBadgeUnavailable,
            ]}>
            <Text
              style={[
                styles.availabilityText,
                item.availability === 'available' &&
                  styles.availabilityTextAvailable,
                item.availability === 'unavailable' &&
                  styles.availabilityTextUnavailable,
              ]}>
              {item.availability === 'available'
                ? 'متاح'
                : item.availability === 'unavailable'
                  ? 'غير متاح'
                  : 'مشغول'}
            </Text>
          </View>
          {item.rating && (
            <Text style={styles.ratingText}>⭐ {item.rating.toFixed(1)}</Text>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );

  if (matchesLoading && matches.length === 0) {
    return <LoadingSpinner message="جاري تحميل المتبرعين..." />;
  }

  if (matches.length === 0) {
    return (
      <View style={styles.container}>
        <EmptyState
          title="لا توجد تطابقات"
          message="لم يتم العثور على متبرعين متطابقين"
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
  matchHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing[2],
  },
  donorName: {
    ...typography.textVariants.bodyLg,
    fontWeight: '600',
    color: '#000',
    flex: 1,
    textAlign: 'right',
  },
  bloodType: {
    ...typography.textVariants.subheadingMd,
    fontWeight: 'bold',
    color: colors.semantic.error,
    marginLeft: 12,
  },
  matchLocation: {
    ...typography.textVariants.caption,
    color: colors.neutral.textSubtle,
    marginBottom: spacing[2],
    textAlign: 'right',
  },
  matchFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  availabilityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    backgroundColor: colors.neutral.surface,
  },
  availabilityBadgeAvailable: {
    backgroundColor: colors.semantic.successSurface,
  },
  availabilityBadgeUnavailable: {
    backgroundColor: colors.semantic.errorSurface,
  },
  availabilityText: {
    ...typography.textVariants.caption,
    color: colors.neutral.textSubtle,
    fontWeight: '600',
  },
  availabilityTextAvailable: {
    color: colors.semantic.success,
  },
  availabilityTextUnavailable: {
    color: colors.semantic.error,
  },
  ratingText: {
    ...typography.textVariants.bodyMd,
    color: colors.semantic.warning,
    fontWeight: '600',
  },
});












