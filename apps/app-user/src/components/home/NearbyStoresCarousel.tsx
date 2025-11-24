import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';

interface Store {
  id: string;
  name: string;
  nameAr: string;
  image?: string;
  category: 'restaurant' | 'grocery' | 'supermarket' | 'pharmacy';
  rating: number;
  deliveryTime: string;
  deliveryFee: number;
  distance: string;
  isOpen: boolean;
  hasPromo?: boolean;
  promoText?: string;
}

interface NearbyStoresCarouselProps {
  stores: Store[];
  title?: string;
  onSeeAll?: () => void;
}

/**
 * NearbyStoresCarousel - عرض المتاجر القريبة كـ Carousel
 * نقرتين للوصول: Home → Store Details
 */
export const NearbyStoresCarousel: React.FC<NearbyStoresCarouselProps> = ({
  stores,
  title,
  onSeeAll,
}) => {
  const { t } = useTranslation();
  const navigation = useNavigation<any>();

  const handleStorePress = (store: Store) => {
    // نقرة واحدة للانتقال مباشرة لتفاصيل المتجر
    navigation.navigate('Dsh', {
      screen: 'DshStoreDetails',
      params: { storeId: store.id },
    });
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

  const getCategoryColor = (category: Store['category']): string => {
    const colors = {
      restaurant: '#FF6B35',
      grocery: '#10B981',
      supermarket: '#3B82F6',
      pharmacy: '#EF4444',
    };
    return colors[category] || '#6B7280';
  };

  if (stores.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>{title || t('home.nearbyStores')}</Text>
        {onSeeAll && (
          <TouchableOpacity onPress={onSeeAll} activeOpacity={0.7}>
            <Text style={styles.seeAll}>{t('common.seeAll')}</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Carousel */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        decelerationRate="fast"
        snapToInterval={172} // card width + margin
      >
        {stores.map((store) => (
          <TouchableOpacity
            key={store.id}
            style={styles.storeCard}
            onPress={() => handleStorePress(store)}
            activeOpacity={0.9}>
            
            {/* Store Image */}
            <View style={styles.imageContainer}>
              {store.image ? (
                <Image source={{ uri: store.image }} style={styles.storeImage} />
              ) : (
                <View style={[styles.placeholderImage, { backgroundColor: getCategoryColor(store.category) + '20' }]}>
                  <Text style={styles.categoryIcon}>{getCategoryIcon(store.category)}</Text>
                </View>
              )}
              
              {/* Promo Badge */}
              {store.hasPromo && (
                <View style={styles.promoBadge}>
                  <Text style={styles.promoText}>{store.promoText || '🔥 عرض'}</Text>
                </View>
              )}

              {/* Closed Overlay */}
              {!store.isOpen && (
                <View style={styles.closedOverlay}>
                  <Text style={styles.closedText}>مغلق</Text>
                </View>
              )}
            </View>

            {/* Store Info */}
            <View style={styles.storeInfo}>
              <Text style={styles.storeName} numberOfLines={1}>
                {store.nameAr || store.name}
              </Text>

              <View style={styles.metaRow}>
                <View style={styles.ratingContainer}>
                  <Text style={styles.ratingIcon}>⭐</Text>
                  <Text style={styles.ratingText}>{store.rating.toFixed(1)}</Text>
                </View>
                <Text style={styles.metaDot}>•</Text>
                <Text style={styles.metaText}>{store.distance}</Text>
              </View>

              <View style={styles.deliveryRow}>
                <Text style={styles.deliveryTime}>🕐 {store.deliveryTime}</Text>
                <Text style={styles.deliveryFee}>
                  {store.deliveryFee === 0 ? '🆓 توصيل مجاني' : `💵 ${store.deliveryFee} ر.ي`}
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    textAlign: 'right',
  },
  seeAll: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0066CC',
  },
  scrollContent: {
    paddingHorizontal: 12,
  },
  storeCard: {
    width: 160,
    marginHorizontal: 6,
    backgroundColor: '#fff',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  imageContainer: {
    width: '100%',
    height: 100,
    position: 'relative',
  },
  storeImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  placeholderImage: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryIcon: {
    fontSize: 36,
  },
  promoBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#EF4444',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  promoText: {
    fontSize: 10,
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
    fontSize: 14,
    fontWeight: '700',
    color: '#fff',
  },
  storeInfo: {
    padding: 12,
  },
  storeName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
    textAlign: 'right',
    marginBottom: 6,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginBottom: 6,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingIcon: {
    fontSize: 12,
    marginLeft: 2,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#111827',
  },
  metaDot: {
    fontSize: 12,
    color: '#9CA3AF',
    marginHorizontal: 6,
  },
  metaText: {
    fontSize: 12,
    color: '#6B7280',
  },
  deliveryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  deliveryTime: {
    fontSize: 11,
    color: '#6B7280',
  },
  deliveryFee: {
    fontSize: 11,
    color: '#10B981',
    fontWeight: '600',
  },
});

export default NearbyStoresCarousel;

