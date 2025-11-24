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

interface KnzListing {
  id: string;
  title: string;
  titleAr: string;
  price: number;
  currency: string;
  image?: string;
  location: string;
  locationAr: string;
  category: string;
  categoryAr: string;
  createdAt: string;
  sellerName?: string;
  isNegotiable?: boolean;
  isFeatured?: boolean;
}

interface KnzFeaturedCarouselProps {
  listings: KnzListing[];
  title?: string;
  onSeeAll?: () => void;
}

/**
 * KnzFeaturedCarousel - عرض إعلانات السوق المميزة
 * نقرتين للوصول: Home → Listing Details
 */
export const KnzFeaturedCarousel: React.FC<KnzFeaturedCarouselProps> = ({
  listings,
  title,
  onSeeAll,
}) => {
  const { t } = useTranslation();
  const navigation = useNavigation<any>();

  const handleListingPress = (listing: KnzListing) => {
    navigation.navigate('Knz', {
      screen: 'KnzListingDetails',
      params: { listingId: listing.id },
    });
  };

  const formatPrice = (price: number, currency: string): string => {
    return `${price.toLocaleString('ar-YE')} ${currency}`;
  };

  const getTimeAgo = (dateString: string): string => {
    const now = new Date();
    const date = new Date(dateString);
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHours / 24);

    if (diffHours < 1) return 'الآن';
    if (diffHours < 24) return `منذ ${diffHours} ساعة`;
    if (diffDays === 1) return 'أمس';
    if (diffDays < 7) return `منذ ${diffDays} أيام`;
    return `منذ ${Math.floor(diffDays / 7)} أسبوع`;
  };

  if (listings.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Text style={styles.titleIcon}>🏪</Text>
          <Text style={styles.title}>{title || t('home.knzFeatured')}</Text>
        </View>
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
        snapToInterval={212} // card width + margin
      >
        {listings.map((listing) => (
          <TouchableOpacity
            key={listing.id}
            style={styles.listingCard}
            onPress={() => handleListingPress(listing)}
            activeOpacity={0.9}>
            
            {/* Listing Image */}
            <View style={styles.imageContainer}>
              {listing.image ? (
                <Image source={{ uri: listing.image }} style={styles.listingImage} />
              ) : (
                <View style={styles.placeholderImage}>
                  <Text style={styles.placeholderIcon}>📦</Text>
                </View>
              )}
              
              {/* Featured Badge */}
              {listing.isFeatured && (
                <View style={styles.featuredBadge}>
                  <Text style={styles.featuredText}>⭐ مميز</Text>
                </View>
              )}

              {/* Price Tag */}
              <View style={styles.priceTag}>
                <Text style={styles.priceText}>
                  {formatPrice(listing.price, listing.currency)}
                </Text>
                {listing.isNegotiable && (
                  <Text style={styles.negotiableText}>قابل للتفاوض</Text>
                )}
              </View>
            </View>

            {/* Listing Info */}
            <View style={styles.listingInfo}>
              <Text style={styles.listingTitle} numberOfLines={2}>
                {listing.titleAr || listing.title}
              </Text>

              <View style={styles.metaRow}>
                <View style={styles.locationContainer}>
                  <Text style={styles.locationIcon}>📍</Text>
                  <Text style={styles.locationText} numberOfLines={1}>
                    {listing.locationAr || listing.location}
                  </Text>
                </View>
                <Text style={styles.timeAgo}>{getTimeAgo(listing.createdAt)}</Text>
              </View>

              <View style={styles.categoryTag}>
                <Text style={styles.categoryText}>
                  {listing.categoryAr || listing.category}
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        ))}

        {/* "Create Listing" Card */}
        <TouchableOpacity
          style={styles.createCard}
          onPress={() => navigation.navigate('Knz', { screen: 'KnzCreateListing' })}
          activeOpacity={0.9}>
          <View style={styles.createIconContainer}>
            <Text style={styles.createIcon}>➕</Text>
          </View>
          <Text style={styles.createTitle}>{t('home.createListing')}</Text>
          <Text style={styles.createSubtitle}>{t('home.sellYourItems')}</Text>
        </TouchableOpacity>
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
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  titleIcon: {
    fontSize: 20,
    marginLeft: 8,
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
  listingCard: {
    width: 200,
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
    height: 140,
    position: 'relative',
  },
  listingImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  placeholderImage: {
    width: '100%',
    height: '100%',
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderIcon: {
    fontSize: 48,
  },
  featuredBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#F59E0B',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  featuredText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#fff',
  },
  priceTag: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.8)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  priceText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#fff',
  },
  negotiableText: {
    fontSize: 10,
    color: '#10B981',
    marginTop: 2,
  },
  listingInfo: {
    padding: 12,
  },
  listingTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    textAlign: 'right',
    marginBottom: 8,
    lineHeight: 20,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  locationIcon: {
    fontSize: 12,
    marginLeft: 4,
  },
  locationText: {
    fontSize: 12,
    color: '#6B7280',
    flex: 1,
    textAlign: 'right',
  },
  timeAgo: {
    fontSize: 11,
    color: '#9CA3AF',
    marginRight: 8,
  },
  categoryTag: {
    backgroundColor: '#E8F0F8',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  categoryText: {
    fontSize: 11,
    fontWeight: '500',
    color: '#0066CC',
  },
  createCard: {
    width: 160,
    marginHorizontal: 6,
    backgroundColor: '#E8F0F8',
    borderRadius: 16,
    padding: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#0066CC',
    borderStyle: 'dashed',
  },
  createIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#0066CC',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  createIcon: {
    fontSize: 24,
    color: '#fff',
  },
  createTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0066CC',
    textAlign: 'center',
    marginBottom: 4,
  },
  createSubtitle: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
  },
});

export default KnzFeaturedCarousel;

