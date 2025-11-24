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
  'KnzMyListings'
>;

export const KnzMyListingsScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const { myListings, myListingsLoading, fetchMyListings } = useKnzStore();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchMyListings();
  }, [fetchMyListings]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchMyListings();
    setRefreshing(false);
  };

  const handleListingPress = (listing: KnzListing) => {
    navigation.navigate('KnzListingDetails', { listingId: listing.id });
  };

  const handleEditListing = (listing: KnzListing) => {
    navigation.navigate('KnzEditListing', { listingId: listing.id });
  };

  const getStatusText = (status: string): string => {
    const statusMap: Record<string, string> = {
      draft: 'مسودة',
      active: 'نشط',
      sold: 'مباع',
      archived: 'مؤرشف',
      reported: 'مبلغ عنه',
    };
    return statusMap[status] || status;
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
        <View style={styles.listingFooter}>
          <View
            style={[
              styles.statusBadge,
              item.status === 'active' && styles.statusBadgeActive,
              item.status === 'sold' && styles.statusBadgeSold,
            ]}>
            <Text
              style={[
                styles.statusText,
                item.status === 'active' && styles.statusTextActive,
                item.status === 'sold' && styles.statusTextSold,
              ]}>
              {getStatusText(item.status)}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.editButton}
            onPress={() => handleEditListing(item)}>
            <Text style={styles.editButtonText}>تعديل</Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );

  if (myListingsLoading && myListings.length === 0) {
    return <LoadingSpinner message="جاري تحميل قوائمك..." />;
  }

  if (myListings.length === 0) {
    return (
      <View style={styles.container}>
        <EmptyState title="لا توجد قوائم" message="ابدأ بإنشاء قائمة جديدة" />
        <TouchableOpacity
          style={styles.createButton}
          onPress={() => navigation.navigate('KnzCreateListing')}>
          <Text style={styles.createButtonText}>إنشاء قائمة جديدة</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={myListings}
        renderItem={renderListingItem}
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
  listingCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 12,
    overflow: 'hidden',
    flexDirection: 'row',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  listingImage: {
    width: 120,
    height: 120,
    backgroundColor: colors.neutral.surface,
  },
  listingImagePlaceholder: {
    width: 120,
    height: 120,
    backgroundColor: colors.primary.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listingImageText: {
    ...typography.textVariants.bodyMd,
    color: colors.neutral.textSubtle,
  },
  listingInfo: {
    flex: 1,
    padding: padding: spacing[3],
  },
  listingTitle: {
    ...typography.textVariants.bodyMd,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
    textAlign: 'right',
  },
  listingPrice: {
    ...typography.textVariants.bodyLg,
    fontWeight: 'bold',
    color: colors.primary.main,
    marginBottom: spacing[2],
    textAlign: 'right',
  },
  listingFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    backgroundColor: colors.neutral.surface,
  },
  statusBadgeActive: {
    backgroundColor: colors.semantic.successSurface,
  },
  statusBadgeSold: {
    backgroundColor: colors.semantic.warningSurface,
  },
  statusText: {
    ...typography.textVariants.caption,
    color: colors.neutral.textSubtle,
    fontWeight: '600',
  },
  statusTextActive: {
    color: colors.semantic.success,
  },
  statusTextSold: {
    color: colors.semantic.warning,
  },
  editButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: colors.primary.main,
  },
  editButtonText: {
    color: '#fff',
    ...typography.textVariants.caption,
    fontWeight: '600',
  },
  createButton: {
    backgroundColor: colors.primary.main,
    padding: padding: spacing[4],
    padding: padding: spacing[4],
    borderRadius: 8,
    alignItems: 'center',
  },
  createButtonText: {
    color: '#fff',
    ...typography.textVariants.bodyLg,
    fontWeight: '600',
  },
});












