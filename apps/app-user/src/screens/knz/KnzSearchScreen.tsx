import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { KnzStackParamList } from '../../types';
import { useKnzStore } from '../../store/knzStore';
import { KnzListing } from '../../types/knz';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import { colors } from '../../../lib/tokens';


type NavigationProp = NativeStackNavigationProp<KnzStackParamList, 'KnzSearch'>;

export const KnzSearchScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const { listings, listingsLoading, searchListings } = useKnzStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<KnzListing[]>([]);
  const [searching, setSearching] = useState(false);

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      return;
    }

    setSearching(true);
    try {
      const results = await searchListings(searchQuery.trim());
      setSearchResults(Array.isArray(results) ? results : []);
    } catch (error: any) {
      console.error('Search error:', error);
      setSearchResults([]);
    } finally {
      setSearching(false);
    }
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

  return (
    <View style={styles.container}>
      <View style={styles.searchSection}>
        <TextInput
          style={styles.searchInput}
          placeholder="ابحث في السوق..."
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
          disabled={searching || !searchQuery.trim()}>
          <Text style={styles.searchButtonText}>بحث</Text>
        </TouchableOpacity>
      </View>

      {searching && <LoadingSpinner message="جاري البحث..." />}

      {!searching && searchResults.length === 0 && searchQuery.trim() && (
        <EmptyState
          title="لا توجد نتائج"
          message="لم يتم العثور على قوائم تطابق البحث"
        />
      )}

      {!searching && searchQuery.trim() === '' && (
        <EmptyState title="ابدأ البحث" message="اكتب كلمة البحث في الأعلى" />
      )}

      {!searching && searchResults.length > 0 && (
        <FlatList
          data={searchResults}
          renderItem={renderListingItem}
          keyExtractor={item => item.id}
          numColumns={2}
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












