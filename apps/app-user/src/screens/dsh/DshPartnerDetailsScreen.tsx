import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Image,
  Alert,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { ErrorView } from '../../components/common/ErrorView';
import { colors } from '../../../lib/tokens';


export interface DshPartner {
  id: string;
  name: string;
  nameAr: string;
  description?: string;
  descriptionAr?: string;
  logoUrl?: string;
  coverImageUrl?: string;
  rating?: number;
  reviewCount?: number;
  deliveryTime?: string;
  minimumOrder?: number;
  deliveryFee?: number;
  currency: string;
  status: 'active' | 'inactive';
  policies?: {
    deliveryChannels: string[];
    paymentMethods: string[];
    workingHours?: {
      day: string;
      open: string;
      close: string;
    }[];
  };
  zones?: {
    id: string;
    name: string;
    nameAr: string;
    deliveryFee: number;
  }[];
}

export const DshPartnerDetailsScreen: React.FC = () => {
  const route = useRoute();
  const navigation = useNavigation<any>();
  const { partnerId } = route.params as { partnerId: string };

  const [partner, setPartner] = useState<DshPartner | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchPartnerDetails();
  }, [partnerId]);

  const fetchPartnerDetails = async () => {
    try {
      setLoading(true);
      setError(null);
      // TODO: Replace with actual API call
      // const partnerData = await dshService.getPartnerDetails(partnerId);
      // setPartner(partnerData);

      // Mock data for now
      const mockPartner: DshPartner = {
        id: partnerId,
        name: 'Store Name',
        nameAr: 'اسم المتجر',
        descriptionAr: 'وصف المتجر',
        rating: 4.5,
        reviewCount: 120,
        deliveryTime: '30-45 دقيقة',
        minimumOrder: 10,
        deliveryFee: 5,
        currency: 'YER',
        status: 'active',
        policies: {
          deliveryChannels: ['platform', 'pickup'],
          paymentMethods: ['wallet', 'cash'],
        },
      };
      setPartner(mockPartner);
    } catch (err: any) {
      setError(err.message || 'فشل تحميل تفاصيل المتجر');
    } finally {
      setLoading(false);
    }
  };

  const handleViewProducts = () => {
    navigation.navigate('DshProducts', { partnerId });
  };

  const handleViewPolicies = () => {
    // Navigate to policies screen
    Alert.alert('معلومات', 'سيتم فتح صفحة السياسات');
  };

  const handleViewZones = () => {
    // Navigate to zones screen
    Alert.alert('معلومات', 'سيتم فتح صفحة مناطق التغطية');
  };

  if (loading) {
    return <LoadingSpinner message="جاري التحميل..." />;
  }

  if (error) {
    return <ErrorView message={error} onRetry={fetchPartnerDetails} />;
  }

  if (!partner) {
    return null;
  }

  return (
    <ScrollView style={styles.container}>
      {partner.coverImageUrl ? (
        <Image
          source={{ uri: partner.coverImageUrl }}
          style={styles.coverImage}
        />
      ) : (
        <View style={styles.coverImagePlaceholder} />
      )}

      <View style={styles.content}>
        <View style={styles.header}>
          {partner.logoUrl ? (
            <Image source={{ uri: partner.logoUrl }} style={styles.logo} />
          ) : (
            <View style={styles.logoPlaceholder}>
              <Text style={styles.logoText}>{partner.nameAr.charAt(0)}</Text>
            </View>
          )}
          <View style={styles.headerInfo}>
            <Text style={styles.partnerName}>{partner.nameAr}</Text>
            {partner.rating && (
              <View style={styles.ratingContainer}>
                <Text style={styles.rating}>⭐ {partner.rating}</Text>
                {partner.reviewCount && (
                  <Text style={styles.reviewCount}>
                    ({partner.reviewCount} تقييم)
                  </Text>
                )}
              </View>
            )}
          </View>
        </View>

        {partner.descriptionAr && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>الوصف</Text>
            <Text style={styles.description}>{partner.descriptionAr}</Text>
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>معلومات التوصيل</Text>
          {partner.deliveryTime && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>وقت التوصيل:</Text>
              <Text style={styles.infoValue}>{partner.deliveryTime}</Text>
            </View>
          )}
          {partner.minimumOrder && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>الحد الأدنى للطلب:</Text>
              <Text style={styles.infoValue}>
                {partner.minimumOrder.toFixed(2)} {partner.currency}
              </Text>
            </View>
          )}
          {partner.deliveryFee !== undefined && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>رسوم التوصيل:</Text>
              <Text style={styles.infoValue}>
                {partner.deliveryFee.toFixed(2)} {partner.currency}
              </Text>
            </View>
          )}
        </View>

        {partner.policies && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>السياسات</Text>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>قنوات التوصيل:</Text>
              <Text style={styles.infoValue}>
                {partner.policies.deliveryChannels.join(', ')}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>طرق الدفع:</Text>
              <Text style={styles.infoValue}>
                {partner.policies.paymentMethods.join(', ')}
              </Text>
            </View>
            <TouchableOpacity
              style={styles.linkButton}
              onPress={handleViewPolicies}>
              <Text style={styles.linkText}>عرض جميع السياسات ›</Text>
            </TouchableOpacity>
          </View>
        )}

        {partner.zones && partner.zones.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>مناطق التغطية</Text>
            {partner.zones.slice(0, 3).map(zone => (
              <View key={zone.id} style={styles.zoneRow}>
                <Text style={styles.zoneName}>{zone.nameAr}</Text>
                <Text style={styles.zoneFee}>
                  {zone.deliveryFee.toFixed(2)} {partner.currency}
                </Text>
              </View>
            ))}
            {partner.zones.length > 3 && (
              <TouchableOpacity
                style={styles.linkButton}
                onPress={handleViewZones}>
                <Text style={styles.linkText}>
                  عرض جميع المناطق ({partner.zones.length}) ›
                </Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={handleViewProducts}>
            <Text style={styles.primaryButtonText}>عرض المنتجات</Text>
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
  coverImage: {
    width: '100%',
    height: 200,
    backgroundColor: colors.neutral.surface,
  },
  coverImagePlaceholder: {
    width: '100%',
    height: 200,
    backgroundColor: colors.primary.surface,
  },
  content: {
    padding: padding: spacing[4],
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing[6],
  },
  logo: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginLeft: 16,
  },
  logoPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.primary.main,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 16,
  },
  logoText: {
    ...typography.textVariants.displayLg,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerInfo: {
    flex: 1,
  },
  partnerName: {
    ...typography.textVariants.subheadingLg,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: spacing[2],
    textAlign: 'right',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  rating: {
    ...typography.textVariants.bodyMd,
    color: colors.semantic.warning,
    fontWeight: '600',
  },
  reviewCount: {
    ...typography.textVariants.caption,
    color: colors.neutral.textSubtle,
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
    lineHeight: 20,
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
  linkButton: {
    marginTop: 8,
    paddingVertical: 8,
  },
  linkText: {
    ...typography.textVariants.bodyMd,
    color: colors.primary.main,
    textAlign: 'right',
  },
  zoneRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.neutral.background,
  },
  zoneName: {
    ...typography.textVariants.bodyMd,
    color: '#000',
    textAlign: 'right',
  },
  zoneFee: {
    ...typography.textVariants.bodyMd,
    color: colors.primary.main,
    fontWeight: '600',
  },
  actions: {
    marginTop: 16,
    marginBottom: spacing[8],
  },
  primaryButton: {
    backgroundColor: colors.primary.main,
    padding: padding: spacing[4],
    borderRadius: 8,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#fff',
    ...typography.textVariants.bodyLg,
    fontWeight: '600',
  },
});












