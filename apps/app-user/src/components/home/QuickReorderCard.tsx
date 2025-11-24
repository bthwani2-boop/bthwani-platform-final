import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { useQuickReorderStore } from '../../store/quickReorderStore';
import { useDshStore } from '../../store/dshStore';

/**
 * QuickReorderCard - إعادة الطلب بنقرة واحدة
 * يظهر فقط إذا كان لدى المستخدم طلب سابق قابل لإعادة الطلب
 */
export const QuickReorderCard: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<any>();
  const { 
    lastOrder, 
    canQuickReorder, 
    isLoading,
    instantReorder,
    checkReorderAvailability,
  } = useQuickReorderStore();
  const { reorder } = useDshStore();

  // لا نعرض الكارد إذا لم يكن هناك طلب سابق أو غير قابل لإعادة الطلب
  if (!lastOrder || !canQuickReorder) {
    return null;
  }

  const handleQuickReorder = async () => {
    try {
      const newOrder = await instantReorder();
      if (newOrder) {
        // الانتقال مباشرة لصفحة التتبع
        navigation.navigate('Dsh', {
          screen: 'DshTracking',
          params: { orderId: newOrder.id },
        });
      }
    } catch (error) {
      // في حالة الخطأ، نفتح صفحة إعادة الطلب العادية
      navigation.navigate('Dsh', {
        screen: 'DshReorder',
        params: { orderId: lastOrder.id },
      });
    }
  };

  const formatPrice = (price: number, currency: string) => {
    return `${price.toLocaleString('ar-YE')} ${currency}`;
  };

  const getItemsSummary = () => {
    const itemCount = lastOrder.items?.length || 0;
    if (itemCount === 1) {
      return lastOrder.items[0].productNameAr || lastOrder.items[0].productName;
    }
    return `${itemCount} ${itemCount > 1 ? 'أصناف' : 'صنف'}`;
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerIcon}>⚡</Text>
        <Text style={styles.headerTitle}>{t('home.quickReorder')}</Text>
      </View>

      <View style={styles.card}>
        <View style={styles.storeInfo}>
          <View style={styles.storeIcon}>
            <Text style={styles.storeIconText}>🍕</Text>
          </View>
          <View style={styles.storeDetails}>
            <Text style={styles.storeName}>
              {lastOrder.partnerNameAr || lastOrder.partnerName}
            </Text>
            <Text style={styles.itemsSummary}>{getItemsSummary()}</Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.footer}>
          <View style={styles.priceInfo}>
            <Text style={styles.priceLabel}>💰</Text>
            <Text style={styles.price}>
              {formatPrice(lastOrder.total, lastOrder.currency)}
            </Text>
          </View>

          <View style={styles.timeInfo}>
            <Text style={styles.timeLabel}>⏱️</Text>
            <Text style={styles.time}>
              {lastOrder.estimatedDeliveryTime || '25-35'} {t('home.minutes')}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.reorderButton}
            onPress={handleQuickReorder}
            disabled={isLoading}
            activeOpacity={0.8}>
            {isLoading ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <>
                <Text style={styles.reorderButtonText}>
                  {t('home.orderNow')}
                </Text>
                <Text style={styles.reorderButtonIcon}>⚡</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  headerIcon: {
    fontSize: 18,
    marginLeft: 8,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    textAlign: 'right',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
    borderWidth: 2,
    borderColor: '#0066CC20',
  },
  storeInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  storeIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#FFF3E0',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
  },
  storeIconText: {
    fontSize: 24,
  },
  storeDetails: {
    flex: 1,
  },
  storeName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    textAlign: 'right',
    marginBottom: 4,
  },
  itemsSummary: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'right',
  },
  divider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: 12,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  priceInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  priceLabel: {
    fontSize: 14,
    marginLeft: 4,
  },
  price: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  timeInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeLabel: {
    fontSize: 14,
    marginLeft: 4,
  },
  time: {
    fontSize: 14,
    color: '#6B7280',
  },
  reorderButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0066CC',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    minWidth: 120,
    justifyContent: 'center',
  },
  reorderButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
    marginLeft: 6,
  },
  reorderButtonIcon: {
    fontSize: 14,
  },
});

export default QuickReorderCard;

