import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  StyleSheet,
  Alert,
  FlatList,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { KnzStackParamList } from '../../types';
import { useKnzStore } from '../../store/knzStore';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { ErrorView } from '../../components/common/ErrorView';
import { colors } from '../../../lib/tokens';


type NavigationProp = NativeStackNavigationProp<
  KnzStackParamList,
  'KnzListingDetails'
>;

export const KnzListingDetailsScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute();
  const { listingId } = route.params as { listingId: string };
  const {
    selectedListing,
    listingsLoading,
    listingsError,
    fetchListingDetails,
    addToFavorites,
    removeFromFavorites,
    reportAbuse,
  } = useKnzStore();
  const [imageIndex, setImageIndex] = useState(0);

  useEffect(() => {
    fetchListingDetails(listingId);
  }, [listingId, fetchListingDetails]);

  const handleFavorite = async () => {
    if (!selectedListing) {
      return;
    }

    try {
      if (selectedListing.isFavorite) {
        await removeFromFavorites(listingId);
      } else {
        await addToFavorites(listingId);
      }
      // Refresh listing details
      await fetchListingDetails(listingId);
    } catch (error: any) {
      Alert.alert('خطأ', error.message || 'فشل تحديث المفضلة');
    }
  };

  const handleCreateOrder = () => {
    navigation.navigate('KnzCreateOrder', { listingId });
  };

  const handleContactSeller = () => {
    // TODO: Navigate to chat or create thread
    Alert.alert('معلومات', 'سيتم فتح المحادثة مع البائع');
  };

  const handleReportAbuse = () => {
    Alert.prompt(
      'الإبلاغ عن إساءة',
      'الرجاء إدخال سبب الإبلاغ',
      [
        { text: 'إلغاء', style: 'cancel' },
        {
          text: 'إرسال',
          onPress: async reason => {
            if (reason && reason.trim()) {
              try {
                await reportAbuse(listingId, {
                  reason: reason.trim(),
                });
                Alert.alert('نجح', 'تم إرسال البلاغ بنجاح');
              } catch (error: any) {
                Alert.alert('خطأ', error.message || 'فشل إرسال البلاغ');
              }
            }
          },
        },
      ],
      'plain-text',
    );
  };

  if (listingsLoading && !selectedListing) {
    return <LoadingSpinner message="جاري التحميل..." />;
  }

  if (listingsError) {
    return (
      <ErrorView
        message={listingsError}
        onRetry={() => fetchListingDetails(listingId)}
      />
    );
  }

  if (!selectedListing) {
    return null;
  }

  return (
    <ScrollView style={styles.container}>
      {selectedListing.images && selectedListing.images.length > 0 && (
        <View style={styles.imagesSection}>
          <FlatList
            data={selectedListing.images}
            renderItem={({ item }) => (
              <Image source={{ uri: item }} style={styles.mainImage} />
            )}
            keyExtractor={(item, index) => index.toString()}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={event => {
              const index = Math.round(
                event.nativeEvent.contentOffset.x /
                  event.nativeEvent.layoutMeasurement.width,
              );
              setImageIndex(index);
            }}
          />
          {selectedListing.images.length > 1 && (
            <View style={styles.imageIndicator}>
              <Text style={styles.imageIndicatorText}>
                {imageIndex + 1} / {selectedListing.images.length}
              </Text>
            </View>
          )}
        </View>
      )}

      <View style={styles.content}>
        <View style={styles.header}>
          <View style={styles.titleSection}>
            <Text style={styles.title}>{selectedListing.titleAr}</Text>
            <Text style={styles.price}>
              {selectedListing.price.toFixed(2)} {selectedListing.currency}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.favoriteButton}
            onPress={handleFavorite}>
            <Text style={styles.favoriteIcon}>
              {selectedListing.isFavorite ? '❤️' : '🤍'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>الوصف</Text>
          <Text style={styles.description}>
            {selectedListing.descriptionAr}
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>معلومات القائمة</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>الحالة:</Text>
            <Text style={styles.infoValue}>
              {selectedListing.condition === 'new'
                ? 'جديد'
                : selectedListing.condition === 'used'
                  ? 'مستعمل'
                  : 'مجدّد'}
            </Text>
          </View>
          {selectedListing.categoryNameAr && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>الفئة:</Text>
              <Text style={styles.infoValue}>
                {selectedListing.categoryNameAr}
              </Text>
            </View>
          )}
          {selectedListing.location && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>الموقع:</Text>
              <Text style={styles.infoValue}>
                {selectedListing.location.city}
                {selectedListing.location.region &&
                  `, ${selectedListing.location.region}`}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>البائع</Text>
          <View style={styles.sellerInfo}>
            <Text style={styles.sellerName}>
              {selectedListing.sellerNameAr}
            </Text>
            {selectedListing.sellerRating && (
              <Text style={styles.sellerRating}>
                ⭐ {selectedListing.sellerRating.toFixed(1)}
              </Text>
            )}
          </View>
        </View>

        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.button, styles.primaryButton]}
            onPress={handleCreateOrder}>
            <Text style={styles.primaryButtonText}>شراء الآن</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.button, styles.secondaryButton]}
            onPress={handleContactSeller}>
            <Text style={styles.secondaryButtonText}>التواصل مع البائع</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.button, styles.reportButton]}
            onPress={handleReportAbuse}>
            <Text style={styles.reportButtonText}>الإبلاغ عن إساءة</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.neutral.background,
  },
  imagesSection: {
    position: 'relative',
  },
  mainImage: {
    width: '100%',
    height: 300,
    backgroundColor: colors.neutral.surface,
  },
  imageIndicator: {
    position: 'absolute',
    bottom: 16,
    right: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  imageIndicatorText: {
    color: '#fff',
    ...typography.textVariants.caption,
    fontWeight: '600',
  },
  content: {
    padding: padding: spacing[4],
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing[4],
  },
  titleSection: {
    flex: 1,
  },
  title: {
    ...typography.textVariants.subheadingLg,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: spacing[2],
    textAlign: 'right',
  },
  price: {
    ...typography.textVariants.headingMd,
    fontWeight: 'bold',
    color: colors.primary.main,
    textAlign: 'right',
  },
  favoriteButton: {
    padding: padding: spacing[2],
  },
  favoriteIcon: {
    ...typography.textVariants.headingMd,
  },
  section: {
    backgroundColor: '#fff',
    padding: padding: spacing[4],
    borderRadius: 12,
    marginBottom: 12,
  },
  sectionTitle: {
    ...typography.textVariants.bodyLg,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 12,
    textAlign: 'right',
  },
  description: {
    ...typography.textVariants.bodyMd,
    color: colors.neutral.textSubtle,
    lineHeight: 22,
    textAlign: 'right',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing[2],
  },
  infoLabel: {
    ...typography.textVariants.bodyMd,
    color: colors.neutral.textSubtle,
    textAlign: 'right',
  },
  infoValue: {
    ...typography.textVariants.bodyMd,
    color: '#000',
    fontWeight: '600',
    textAlign: 'right',
  },
  sellerInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sellerName: {
    ...typography.textVariants.bodyLg,
    fontWeight: '600',
    color: '#000',
    textAlign: 'right',
  },
  sellerRating: {
    ...typography.textVariants.bodyMd,
    color: colors.semantic.warning,
    fontWeight: '600',
  },
  actions: {
    marginTop: 16,
    marginBottom: spacing[8],
    gap: 12,
  },
  button: {
    padding: padding: spacing[4],
    borderRadius: 8,
    alignItems: 'center',
  },
  primaryButton: {
    backgroundColor: colors.primary.main,
  },
  primaryButtonText: {
    color: '#fff',
    ...typography.textVariants.bodyLg,
    fontWeight: '600',
  },
  secondaryButton: {
    backgroundColor: colors.neutral.background,
    borderWidth: 1,
    borderColor: colors.neutral.border,
  },
  secondaryButtonText: {
    color: '#000',
    ...typography.textVariants.bodyLg,
    fontWeight: '600',
  },
  reportButton: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: colors.semantic.error,
  },
  reportButtonText: {
    color: colors.semantic.error,
    ...typography.textVariants.bodyMd,
  },
});












