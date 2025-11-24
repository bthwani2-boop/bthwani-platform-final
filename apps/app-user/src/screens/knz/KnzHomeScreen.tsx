import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Image,
  RefreshControl,
  TextInput,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { KnzStackParamList } from '../../types';
import { useKnzStore } from '../../store/knzStore';
import { KnzListing } from '../../types/knz';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { ErrorView } from '../../components/common/ErrorView';
import { EmptyState } from '../../components/common/EmptyState';
import { colors } from '../../../lib/tokens';


type NavigationProp = NativeStackNavigationProp<KnzStackParamList, 'KnzHome'>;

export const KnzHomeScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const {
    listings,
    featuredListings,
    listingsLoading,
    listingsError,
    fetchListings,
    fetchFeaturedListings,
  } = useKnzStore();
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchListings();
    fetchFeaturedListings();
  }, [fetchListings, fetchFeaturedListings]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await Promise.all([fetchListings(), fetchFeaturedListings()]);
    setRefreshing(false);
  };

  const handleListingPress = (listing: KnzListing) => {
    navigation.navigate('KnzListingDetails', { listingId: listing.id });
  };

  const handleSearch = () => {
    if (searchQuery.trim()) {
      navigation.navigate('KnzSearch', undefined);
    }
  };

  const renderListingItem = ({ item }: { item: KnzListing }) => (
    <TouchableOpacity
      style={styles.listingCard}
      onPress={() => handleListingPress(item)}>
      {item.images && item.images.length > 0 ? (
        <Image
          source={{ uri: item.images[0] }}
          style={styles.listingImage}
          resizeMode="cover"
        />
      ) : (
        <View style={styles.listingImagePlaceholder}>
          <Text style={styles.listingImageText}>صورة</Text>
        </View>
      )}
      <View style={styles.listingInfo}>
        <Text style={styles.listingTitle} numberOfLines={2}>
          {item.titleAr}
        </Text>
        <Text style={styles.listingPrice}>
          {item.price.toFixed(2)} {item.currency}
        </Text>
        <Text style={styles.listingLocation}>
          {item.location?.city || 'غير محدد'}
        </Text>
      </View>
    </TouchableOpacity>
  );

  if (listingsLoading && listings.length === 0) {
    return <LoadingSpinner message="جاري تحميل القوائم..." />;
  }

  if (listingsError && listings.length === 0) {
    return <ErrorView message={listingsError} onRetry={fetchListings} />;
  }

  return (
    <View style={styles.container}>
      <View style={styles.searchSection}>
        <TouchableOpacity
          style={styles.searchInput}
          onPress={() => navigation.navigate('KnzSearch')}>
          <Text style={styles.searchPlaceholder}>ابحث في السوق...</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }>
        {featuredListings.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>قوائم مميزة</Text>
              <TouchableOpacity
                onPress={() => navigation.navigate('KnzCategories')}>
                <Text style={styles.seeAllText}>عرض الكل ›</Text>
              </TouchableOpacity>
            </View>
            <FlatList
              data={featuredListings}
              renderItem={renderListingItem}
              keyExtractor={item => item.id}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalList}
            />
          </View>
        )}

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>أحدث القوائم</Text>
            <TouchableOpacity
              onPress={() => navigation.navigate('KnzCategories')}>
              <Text style={styles.seeAllText}>عرض الكل ›</Text>
            </TouchableOpacity>
          </View>
          {listings.length > 0 ? (
            <FlatList
              data={listings}
              renderItem={renderListingItem}
              keyExtractor={item => item.id}
              numColumns={2}
              scrollEnabled={false}
              contentContainerStyle={styles.gridList}
            />
          ) : (
            <EmptyState
              title="لا توجد قوائم"
              message="ابدأ بإنشاء قائمة جديدة"
            />
          )}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.neutral.background,
  },
  searchSection: {
    backgroundColor: '#fff',
    padding: padding: spacing[4],
    borderBottomWidth: 1,
    borderBottomColor: colors.neutral.surface,
  },
  searchInput: {
    borderWidth: 1,
    borderColor: colors.neutral.border,
    borderRadius: 8,
    padding: padding: spacing[3],
    backgroundColor: colors.neutral.backgroundAlt,
  },
  searchPlaceholder: {
    ...typography.textVariants.bodyMd,
    color: colors.neutral.muted,
    textAlign: 'right',
  },
  scrollView: {
    flex: 1,
  },
  section: {
    marginBottom: spacing[6],
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  sectionTitle: {
    ...typography.textVariants.subheadingMd,
    fontWeight: 'bold',
    color: '#000',
    textAlign: 'right',
  },
  seeAllText: {
    ...typography.textVariants.bodyMd,
    color: colors.primary.main,
    textAlign: 'right',
  },
  horizontalList: {
    paddingHorizontal: 16,
  },
  gridList: {
    paddingHorizontal: 8,
  },
  listingCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: padding: spacing[1],
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    width: '48%',
  },
  listingImage: {
    width: '100%',
    height: 150,
    backgroundColor: colors.neutral.surface,
  },
  listingImagePlaceholder: {
    width: '100%',
    height: 150,
    backgroundColor: colors.primary.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listingImageText: {
    ...typography.textVariants.bodyMd,
    color: colors.neutral.textSubtle,
  },
  listingInfo: {
    padding: padding: spacing[3],
  },
  listingTitle: {
    ...typography.textVariants.bodyMd,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
    textAlign: 'right',
    minHeight: 40,
  },
  listingPrice: {
    ...typography.textVariants.bodyLg,
    fontWeight: 'bold',
    color: colors.primary.main,
    marginBottom: 4,
    textAlign: 'right',
  },
  listingLocation: {
    ...typography.textVariants.caption,
    color: colors.neutral.textSubtle,
    textAlign: 'right',
  },
});












