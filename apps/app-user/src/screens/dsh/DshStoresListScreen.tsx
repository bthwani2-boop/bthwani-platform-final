import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  RefreshControl,
  Image,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { EmptyState } from '../../components/common/EmptyState';
import { FAB } from '../../components/common/FAB';

interface Store {
  id: string;
  name: string;
  nameAr: string;
  image?: string;
  category: 'restaurant' | 'grocery' | 'supermarket' | 'pharmacy';
  rating: number;
  reviewCount: number;
  deliveryTime: string;
  deliveryFee: number;
  distance: string;
  isOpen: boolean;
  hasPromo?: boolean;
  promoText?: string;
  minOrder?: number;
}

type FilterType = 'all' | 'restaurant' | 'grocery' | 'supermarket';
type SortType = 'nearest' | 'rating' | 'delivery_time' | 'delivery_fee';

/**
 * DshStoresListScreen - قائمة المتاجر
 * نقرة واحدة للوصول من الشاشة الرئيسية
 * نقرة واحدة للدخول لتفاصيل المتجر
 */
export const DshStoresListScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<any>();

  const [stores, setStores] = useState<Store[]>([]);
  const [filteredStores, setFilteredStores] = useState<Store[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const [sortBy, setSortBy] = useState<SortType>('nearest');

  // Mock data
  useEffect(() => {
    loadStores();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [stores, searchQuery, activeFilter, sortBy]);

  const loadStores = async () => {
    setLoading(true);
    // Mock API call
    setTimeout(() => {
      const mockStores: Store[] = [
        { id: '1', name: 'Pizza Hut', nameAr: 'بيتزا هت', category: 'restaurant', rating: 4.5, reviewCount: 234, deliveryTime: '25-35', deliveryFee: 0, distance: '1.2 كم', isOpen: true, hasPromo: true, promoText: 'خصم 20%' },
        { id: '2', name: 'Al Marai', nameAr: 'المراعي', category: 'grocery', rating: 4.8, reviewCount: 567, deliveryTime: '15-25', deliveryFee: 500, distance: '0.8 كم', isOpen: true },
        { id: '3', name: 'KFC', nameAr: 'كنتاكي', category: 'restaurant', rating: 4.3, reviewCount: 189, deliveryTime: '30-40', deliveryFee: 0, distance: '2.1 كم', isOpen: true },
        { id: '4', name: 'Carrefour', nameAr: 'كارفور', category: 'supermarket', rating: 4.6, reviewCount: 890, deliveryTime: '35-45', deliveryFee: 0, distance: '3.5 كم', isOpen: false },
        { id: '5', name: 'Shawarma House', nameAr: 'بيت الشاورما', category: 'restaurant', rating: 4.7, reviewCount: 456, deliveryTime: '20-30', deliveryFee: 300, distance: '1.5 كم', isOpen: true, hasPromo: true, promoText: 'وجبة مجانية' },
        { id: '6', name: 'Fresh Market', nameAr: 'السوق الطازج', category: 'grocery', rating: 4.4, reviewCount: 123, deliveryTime: '20-30', deliveryFee: 400, distance: '2.0 كم', isOpen: true },
      ];
      setStores(mockStores);
      setLoading(false);
    }, 500);
  };

  const applyFilters = () => {
    let result = [...stores];

    // Apply category filter
    if (activeFilter !== 'all') {
      result = result.filter((s) => s.category === activeFilter);
    }

    // Apply search
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (s) =>
          s.name.toLowerCase().includes(query) ||
          s.nameAr.includes(query)
      );
    }

    // Apply sorting
    switch (sortBy) {
      case 'rating':
        result.sort((a, b) => b.rating - a.rating);
        break;
      case 'delivery_time':
        result.sort((a, b) => parseInt(a.deliveryTime) - parseInt(b.deliveryTime));
        break;
      case 'delivery_fee':
        result.sort((a, b) => a.deliveryFee - b.deliveryFee);
        break;
      case 'nearest':
      default:
        result.sort((a, b) => parseFloat(a.distance) - parseFloat(b.distance));
        break;
    }

    setFilteredStores(result);
  };

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadStores();
    setRefreshing(false);
  }, []);

  const handleStorePress = (store: Store) => {
    navigation.navigate('DshStoreDetails', { storeId: store.id });
  };

  const getCategoryIcon = (category: Store['category']): string => {
    const icons = {
      restaurant: '🍕',
      grocery: '🥬',
      supermarket: '🛒',
      pharmacy: '💊',
    };
    return icons[category] || '🏪';
  };

  const filters: { key: FilterType; label: string; icon: string }[] = [
    { key: 'all', label: 'الكل', icon: '📋' },
    { key: 'restaurant', label: 'مطاعم', icon: '🍕' },
    { key: 'grocery', label: 'بقالة', icon: '🥬' },
    { key: 'supermarket', label: 'سوبرماركت', icon: '🛒' },
  ];

  const renderStoreItem = ({ item }: { item: Store }) => (
    <TouchableOpacity
      style={[styles.storeCard, !item.isOpen && styles.storeCardClosed]}
      onPress={() => handleStorePress(item)}
      activeOpacity={0.9}
      disabled={!item.isOpen}>
      
      {/* Store Image */}
      <View style={styles.storeImageContainer}>
        {item.image ? (
          <Image source={{ uri: item.image }} style={styles.storeImage} />
        ) : (
          <View style={styles.storeImagePlaceholder}>
            <Text style={styles.storeImageIcon}>{getCategoryIcon(item.category)}</Text>
          </View>
        )}
        
        {item.hasPromo && (
          <View style={styles.promoBadge}>
            <Text style={styles.promoText}>🔥 {item.promoText}</Text>
          </View>
        )}

        {!item.isOpen && (
          <View style={styles.closedOverlay}>
            <Text style={styles.closedText}>مغلق</Text>
          </View>
        )}
      </View>

      {/* Store Info */}
      <View style={styles.storeInfo}>
        <View style={styles.storeHeader}>
          <Text style={styles.storeName} numberOfLines={1}>
            {item.nameAr || item.name}
          </Text>
          <View style={styles.ratingBadge}>
            <Text style={styles.ratingIcon}>⭐</Text>
            <Text style={styles.ratingText}>{item.rating.toFixed(1)}</Text>
            <Text style={styles.reviewCount}>({item.reviewCount})</Text>
          </View>
        </View>

        <View style={styles.storeMeta}>
          <View style={styles.metaItem}>
            <Text style={styles.metaIcon}>🕐</Text>
            <Text style={styles.metaText}>{item.deliveryTime} دقيقة</Text>
          </View>
          <View style={styles.metaDivider} />
          <View style={styles.metaItem}>
            <Text style={styles.metaIcon}>📍</Text>
            <Text style={styles.metaText}>{item.distance}</Text>
          </View>
          <View style={styles.metaDivider} />
          <View style={styles.metaItem}>
            <Text style={[styles.metaText, item.deliveryFee === 0 && styles.freeDelivery]}>
              {item.deliveryFee === 0 ? '🆓 توصيل مجاني' : `💵 ${item.deliveryFee} ر.ي`}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  const fabPrimaryAction = {
    id: 'quick-order',
    icon: '⚡',
    label: 'Quick Order',
    labelAr: 'طلب سريع',
    onPress: () => navigation.navigate('DshQuickOrder'),
    color: '#0066CC',
  };

  return (
    <View style={styles.container}>
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="ابحث عن مطعم أو متجر..."
            placeholderTextColor="#9CA3AF"
            value={searchQuery}
            onChangeText={setSearchQuery}
            textAlign="right"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Text style={styles.clearIcon}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Filters */}
      <View style={styles.filtersContainer}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={filters}
          keyExtractor={(item) => item.key}
          contentContainerStyle={styles.filtersList}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.filterChip,
                activeFilter === item.key && styles.filterChipActive,
              ]}
              onPress={() => setActiveFilter(item.key)}>
              <Text style={styles.filterIcon}>{item.icon}</Text>
              <Text
                style={[
                  styles.filterLabel,
                  activeFilter === item.key && styles.filterLabelActive,
                ]}>
                {item.label}
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>

      {/* Stores List */}
      <FlatList
        data={filteredStores}
        renderItem={renderStoreItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={
          filteredStores.length === 0 ? styles.emptyContainer : styles.listContainer
        }
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        ListEmptyComponent={
          <EmptyState
            icon="🏪"
            title="لا توجد متاجر"
            message="جرّب تغيير الفلتر أو البحث بكلمة أخرى"
            action={{
              label: 'إعادة ضبط الفلاتر',
              onPress: () => {
                setActiveFilter('all');
                setSearchQuery('');
              },
            }}
          />
        }
      />

      {/* FAB */}
      <FAB primaryAction={fabPrimaryAction} position="bottom-left" />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  searchContainer: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    paddingHorizontal: 12,
  },
  searchIcon: {
    fontSize: 16,
    marginLeft: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 14,
    color: '#111827',
  },
  clearIcon: {
    fontSize: 16,
    color: '#9CA3AF',
    padding: 4,
  },
  filtersContainer: {
    backgroundColor: '#fff',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  filtersList: {
    paddingHorizontal: 12,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    marginHorizontal: 4,
  },
  filterChipActive: {
    backgroundColor: '#0066CC',
  },
  filterIcon: {
    fontSize: 14,
    marginLeft: 6,
  },
  filterLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: '#374151',
  },
  filterLabelActive: {
    color: '#fff',
  },
  listContainer: {
    padding: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  storeCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    marginBottom: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  storeCardClosed: {
    opacity: 0.7,
  },
  storeImageContainer: {
    width: '100%',
    height: 140,
    position: 'relative',
  },
  storeImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  storeImagePlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  storeImageIcon: {
    fontSize: 48,
  },
  promoBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: '#EF4444',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  promoText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#fff',
  },
  closedOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closedText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
  },
  storeInfo: {
    padding: 16,
  },
  storeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  storeName: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    textAlign: 'right',
    marginLeft: 12,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  ratingIcon: {
    fontSize: 12,
    marginLeft: 4,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#92400E',
  },
  reviewCount: {
    fontSize: 10,
    color: '#B45309',
    marginRight: 2,
  },
  storeMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaIcon: {
    fontSize: 12,
    marginLeft: 4,
  },
  metaText: {
    fontSize: 12,
    color: '#6B7280',
  },
  metaDivider: {
    width: 1,
    height: 12,
    backgroundColor: '#E5E7EB',
    marginHorizontal: 10,
  },
  freeDelivery: {
    color: '#10B981',
    fontWeight: '600',
  },
});

export default DshStoresListScreen;

