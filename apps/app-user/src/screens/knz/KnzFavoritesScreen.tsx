import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Image,
  RefreshControl,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { KnzStackParamList } from '../../types';
import { useKnzStore } from '../../store/knzStore';
import { KnzListing } from '../../types/knz';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import { colors } from '../../../lib/tokens';


type NavigationProp = NativeStackNavigationProp<
  KnzStackParamList,
  'KnzFavorites'
>;

export const KnzFavoritesScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const { favorites, favoritesLoading, fetchFavorites } = useKnzStore();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchFavorites();
  }, [fetchFavorites]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchFavorites();
    setRefreshing(false);
  };

  const handleListingPress = (listing: KnzListing) => {
    navigation.navigate('KnzListingDetails', { listingId: listing.id });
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

  if (favoritesLoading && favorites.length === 0) {
    return <LoadingSpinner message="جاري تحميل المفضلة..." />;
  }

  if (favorites.length === 0) {
    return (
      <View style={styles.container}>
        <EmptyState
          title="لا توجد مفضلة"
          message="أضف قوائم إلى المفضلة لعرضها هنا"
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={favorites}
        renderItem={renderListingItem}
        keyExtractor={item => item.id}
        numColumns={2}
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
    padding: padding: spacing[2],
  },
  listingCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: padding: spacing[1],
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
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












