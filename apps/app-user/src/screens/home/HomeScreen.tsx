import React, { useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  StatusBar,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { useAppStore } from '../../store/appStore';
import { useDshStore } from '../../store/dshStore';
import { useQuickReorderStore } from '../../store/quickReorderStore';
import { useSmartDefaultsStore } from '../../store/smartDefaultsStore';
import { ServiceCode } from '../../types';
import { colors } from '../../../shared/src/ui/theme';

// Components
import { QuickReorderCard } from '../../components/home/QuickReorderCard';
import { ActiveOrderCard } from '../../components/home/ActiveOrderCard';
import { NearbyStoresCarousel } from '../../components/home/NearbyStoresCarousel';
import { KnzFeaturedCarousel } from '../../components/home/KnzFeaturedCarousel';
import { FAB } from '../../components/common/FAB';

/**
 * HomeScreen - الشاشة الرئيسية المحسّنة
 * 
 * التصميم يتبع قاعدة 80/15/5:
 * - 80%: DSH + KNZ + WLT (ظاهرة دائماً، أقل نقرات)
 * - 15%: KWD + ARB + AMN (قسم خدمات إضافية)
 * - 5%: ESF + MRF + SND (مجمّعة في "خدمات المجتمع")
 * 
 * ميزانية النقرات:
 * - إعادة طلب DSH: نقرة واحدة
 * - طلب DSH جديد: نقرتين
 * - تصفح KNZ: نقرتين
 * - عرض المحفظة: نقرة واحدة (Tab)
 */
export const HomeScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<any>();
  const { services, user } = useAppStore();
  const { orders, fetchOrders } = useDshStore();
  const { setRecentOrders } = useQuickReorderStore();
  const { getSmartSuggestions } = useSmartDefaultsStore();

  const [refreshing, setRefreshing] = React.useState(false);

  // تحميل البيانات الأولية
  useEffect(() => {
    loadInitialData();
  }, []);

  // تحديث store إعادة الطلب عند تغيّر الطلبات
  useEffect(() => {
    if (orders.length > 0) {
      setRecentOrders(orders);
    }
  }, [orders]);

  const loadInitialData = async () => {
    try {
      await fetchOrders();
    } catch (error) {
      console.error('Error loading initial data:', error);
    }
  };

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadInitialData();
    setRefreshing(false);
  }, []);

  // الاقتراحات الذكية
  const smartSuggestions = useMemo(() => getSmartSuggestions(), []);

  // التنقل للخدمات
  const handleServicePress = useCallback((serviceCode: ServiceCode) => {
    const navigationMap: Record<ServiceCode, { navigator: string; screen: string }> = {
      DSH: { navigator: 'Dsh', screen: 'DshStoresList' },
      KNZ: { navigator: 'Knz', screen: 'KnzHome' },
      AMN: { navigator: 'Amn', screen: 'AmnQuote' },
      WLT: { navigator: 'Main', screen: 'Wallet' },
      ARB: { navigator: 'Arb', screen: 'ArbOffers' },
      KWD: { navigator: 'Kwd', screen: 'KwdSearch' },
      MRF: { navigator: 'Mrf', screen: 'MrfReports' },
      ESF: { navigator: 'Esf', screen: 'EsfRequest' },
      SND: { navigator: 'Snd', screen: 'SndRequest' },
    };

    const route = navigationMap[serviceCode];
    if (route) {
      navigation.navigate(route.navigator, { screen: route.screen });
    }
  }, [navigation]);

  // خدمات 80% (الأساسية)
  const primaryServices = useMemo(() => [
    { code: 'DSH' as ServiceCode, icon: '🍕', label: 'مطاعم', color: colors.secondary.main },
    { code: 'DSH' as ServiceCode, icon: '🛒', label: 'سوبرماركت', color: colors.semantic.success, variant: 'grocery' },
    { code: 'KNZ' as ServiceCode, icon: '🏪', label: 'السوق', color: colors.semantic.info },
    { code: 'WLT' as ServiceCode, icon: '💳', label: 'المحفظة', color: colors.accent.purple },
  ], []);

  // خدمات 15% (الإضافية)
  const secondaryServices = useMemo(() => [
    { code: 'AMN' as ServiceCode, icon: '🚕', label: 'تاكسي آمن', color: '#F59E0B' },
    { code: 'KWD' as ServiceCode, icon: '💼', label: 'وظائف', color: '#06B6D4' },
    { code: 'ARB' as ServiceCode, icon: '📋', label: 'حجز/وساطة', color: '#EC4899' },
  ], []);

  // خدمات 5% (المجتمع)
  const communityServices = useMemo(() => [
    { code: 'ESF' as ServiceCode, icon: '🩸', label: 'تبرع بالدم' },
    { code: 'MRF' as ServiceCode, icon: '🔍', label: 'مفقودات' },
    { code: 'SND' as ServiceCode, icon: '🤝', label: 'برامج ومبادرات' },
  ], []);

  // Mock data للمتاجر القريبة
  const nearbyStores = useMemo(() => [
    { id: '1', name: 'Pizza Hut', nameAr: 'بيتزا هت', category: 'restaurant' as const, rating: 4.5, deliveryTime: '25-35 دقيقة', deliveryFee: 0, distance: '1.2 كم', isOpen: true, hasPromo: true, promoText: '🔥 خصم 20%' },
    { id: '2', name: 'Al Marai', nameAr: 'المراعي', category: 'grocery' as const, rating: 4.8, deliveryTime: '15-25 دقيقة', deliveryFee: 500, distance: '0.8 كم', isOpen: true },
    { id: '3', name: 'KFC', nameAr: 'كنتاكي', category: 'restaurant' as const, rating: 4.3, deliveryTime: '30-40 دقيقة', deliveryFee: 0, distance: '2.1 كم', isOpen: true },
    { id: '4', name: 'Carrefour', nameAr: 'كارفور', category: 'supermarket' as const, rating: 4.6, deliveryTime: '35-45 دقيقة', deliveryFee: 0, distance: '3.5 كم', isOpen: false },
  ], []);

  // Mock data لإعلانات KNZ
  const knzListings = useMemo(() => [
    { id: '1', title: 'iPhone 14 Pro Max', titleAr: 'آيفون 14 برو ماكس', price: 450000, currency: 'ر.ي', location: 'Sanaa', locationAr: 'صنعاء', category: 'Electronics', categoryAr: 'إلكترونيات', createdAt: new Date().toISOString(), isFeatured: true, isNegotiable: true },
    { id: '2', title: 'Toyota Camry 2020', titleAr: 'تويوتا كامري 2020', price: 8500000, currency: 'ر.ي', location: 'Aden', locationAr: 'عدن', category: 'Vehicles', categoryAr: 'سيارات', createdAt: new Date(Date.now() - 86400000).toISOString() },
    { id: '3', title: 'Apartment for Rent', titleAr: 'شقة للإيجار', price: 150000, currency: 'ر.ي/شهر', location: 'Sanaa', locationAr: 'صنعاء', category: 'Real Estate', categoryAr: 'عقارات', createdAt: new Date(Date.now() - 172800000).toISOString(), isNegotiable: true },
  ], []);

  // إعداد FAB
  const fabPrimaryAction = useMemo(() => ({
    id: 'quick-order',
    icon: '⚡',
    label: 'Quick Order',
    labelAr: 'طلب سريع',
    onPress: () => navigation.navigate('Dsh', { screen: 'DshQuickOrder' }),
    color: '#0066CC',
  }), [navigation]);

  const fabSecondaryActions = useMemo(() => [
    {
      id: 'new-listing',
      icon: '➕',
      label: 'New Listing',
      labelAr: 'إعلان جديد',
      onPress: () => navigation.navigate('Knz', { screen: 'KnzCreateListing' }),
      color: '#10B981',
    },
    {
      id: 'taxi',
      icon: '🚕',
      label: 'Book Taxi',
      labelAr: 'طلب تاكسي',
      onPress: () => navigation.navigate('Amn', { screen: 'AmnQuote' }),
      color: '#F59E0B',
    },
  ], [navigation]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }>
        
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <TouchableOpacity style={styles.locationButton}>
              <Text style={styles.locationIcon}>📍</Text>
              <Text style={styles.locationText}>صنعاء</Text>
              <Text style={styles.locationArrow}>▼</Text>
            </TouchableOpacity>
            
            <View style={styles.headerActions}>
              <TouchableOpacity 
                style={styles.headerIconButton}
                onPress={() => navigation.navigate('Notifications')}>
                <Text style={styles.headerIcon}>🔔</Text>
                <View style={styles.notificationBadge}>
                  <Text style={styles.notificationBadgeText}>3</Text>
                </View>
              </TouchableOpacity>
            </View>
          </View>

          {/* Search Bar */}
          <TouchableOpacity 
            style={styles.searchBar}
            onPress={() => navigation.navigate('Search')}
            activeOpacity={0.8}>
            <Text style={styles.searchIcon}>🔍</Text>
            <Text style={styles.searchPlaceholder}>{t('common.search')}...</Text>
          </TouchableOpacity>
        </View>

        {/* Active Order Card - يظهر أولاً إذا كان هناك طلب نشط */}
        <ActiveOrderCard />

        {/* Quick Reorder Card - نقرة واحدة لإعادة الطلب */}
        <QuickReorderCard />

        {/* Primary Services (80%) - Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('home.quickActions')}</Text>
          <View style={styles.quickActionsGrid}>
            {primaryServices.map((service, index) => (
              <TouchableOpacity
                key={`${service.code}-${index}`}
                style={[styles.quickActionCard, { borderColor: service.color + '40' }]}
                onPress={() => handleServicePress(service.code)}
                activeOpacity={0.8}>
                <View style={[styles.quickActionIcon, { backgroundColor: service.color + '20' }]}>
                  <Text style={styles.quickActionEmoji}>{service.icon}</Text>
                </View>
                <Text style={styles.quickActionLabel}>{service.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Nearby Stores Carousel - نقرتين للوصول */}
        <NearbyStoresCarousel
          stores={nearbyStores}
          title={smartSuggestions.isLunchTime ? '🍽️ وقت الغداء - اطلب الآن' : smartSuggestions.isDinnerTime ? '🌙 وقت العشاء' : t('home.nearbyStores')}
          onSeeAll={() => navigation.navigate('Dsh', { screen: 'DshStoresList' })}
        />

        {/* KNZ Featured Carousel */}
        <KnzFeaturedCarousel
          listings={knzListings}
          title={t('home.knzFeatured')}
          onSeeAll={() => navigation.navigate('Knz', { screen: 'KnzHome' })}
        />

        {/* Secondary Services (15%) */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('home.additionalServices')}</Text>
          <View style={styles.secondaryServicesRow}>
            {secondaryServices.map((service) => (
              <TouchableOpacity
                key={service.code}
                style={styles.secondaryServiceCard}
                onPress={() => handleServicePress(service.code)}
                activeOpacity={0.8}>
                <View style={[styles.secondaryServiceIcon, { backgroundColor: service.color + '20' }]}>
                  <Text style={styles.secondaryServiceEmoji}>{service.icon}</Text>
                </View>
                <Text style={styles.secondaryServiceLabel}>{service.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Community Services (5%) */}
        <View style={styles.section}>
          <TouchableOpacity
            style={styles.communityCard}
            onPress={() => navigation.navigate('Community')}
            activeOpacity={0.9}>
            <View style={styles.communityHeader}>
              <Text style={styles.communityIcon}>🤝</Text>
              <View style={styles.communityInfo}>
                <Text style={styles.communityTitle}>{t('home.communityServices')}</Text>
                <Text style={styles.communitySubtitle}>تبرع بالدم • مفقودات • برامج ومبادرات</Text>
              </View>
              <Text style={styles.communityArrow}>←</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Bottom Spacer for FAB */}
        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* FAB */}
      <FAB
        primaryAction={fabPrimaryAction}
        secondaryActions={fabSecondaryActions}
        position="bottom-left"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  locationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  locationIcon: {
    fontSize: 14,
    marginLeft: 6,
  },
  locationText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    marginLeft: 4,
  },
  locationArrow: {
    fontSize: 10,
    color: '#6B7280',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerIconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  headerIcon: {
    fontSize: 18,
  },
  notificationBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: '#EF4444',
    width: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  notificationBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#fff',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
  },
  searchIcon: {
    fontSize: 16,
    marginLeft: 10,
  },
  searchPlaceholder: {
    fontSize: 14,
    color: '#9CA3AF',
    flex: 1,
    textAlign: 'right',
  },
  section: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    textAlign: 'right',
    marginBottom: 16,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  quickActionCard: {
    width: '48%',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    alignItems: 'center',
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  quickActionIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  quickActionEmoji: {
    fontSize: 28,
  },
  quickActionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    textAlign: 'center',
  },
  secondaryServicesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  secondaryServiceCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    marginHorizontal: 4,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  secondaryServiceIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  secondaryServiceEmoji: {
    fontSize: 22,
  },
  secondaryServiceLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
    textAlign: 'center',
  },
  communityCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  communityHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  communityIcon: {
    fontSize: 32,
    marginLeft: 12,
  },
  communityInfo: {
    flex: 1,
  },
  communityTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    textAlign: 'right',
    marginBottom: 4,
  },
  communitySubtitle: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'right',
  },
  communityArrow: {
    fontSize: 20,
    color: '#9CA3AF',
  },
  bottomSpacer: {
    height: 100,
  },
});

export default HomeScreen;
