import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { partnerService } from '../../services/partner/partnerService';
import { Partner } from '../../types/partner';
import { colors } from '../../../lib/tokens';


export const PartnerDetailsScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<any>();
  const route = useRoute<{ params: { partnerId: string } }>();
  const [loading, setLoading] = useState(true);
  const [partner, setPartner] = useState<Partner | null>(null);

  useEffect(() => {
    loadPartner();
  }, []);

  const loadPartner = async () => {
    try {
      setLoading(true);
      const data = await partnerService.getPartnerDetails(route.params.partnerId);
      setPartner(data);
    } catch (error) {
      console.error('Error loading partner:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !partner) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary.main} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.label}>الاسم</Text>
        <Text style={styles.value}>{partner.name || partner.phoneNumber}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>اسم العمل</Text>
        <Text style={styles.value}>{partner.businessName || '-'}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>الحالة</Text>
        <Text style={styles.value}>{t(`partners.status.${partner.status}`)}</Text>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => navigation.navigate('PartnerKYC', { partnerId: partner.id })}
        >
          <Text style={styles.actionButtonText}>{t('partners.kyc')}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => navigation.navigate('PartnerDocuments', { partnerId: partner.id })}
        >
          <Text style={styles.actionButtonText}>{t('partners.documents')}</Text>
        </TouchableOpacity>
        {partner.status === 'pending_approval' && (
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('PartnerApprove', { partnerId: partner.id })}
          >
            <Text style={styles.actionButtonText}>{t('partners.approve')}</Text>
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.neutral.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  section: {
    backgroundColor: '#fff',
    padding: padding: spacing[4],
    padding: padding: spacing[2],
    borderRadius: 8,
  },
  label: {
    ...typography.textVariants.bodyMd,
    color: colors.neutral.textSubtle,
    marginBottom: 4,
  },
  value: {
    ...typography.textVariants.subheadingMd,
    fontWeight: 'bold',
    color: '#000',
  },
  actions: {
    padding: padding: spacing[4],
    gap: 8,
  },
  actionButton: {
    backgroundColor: colors.primary.main,
    padding: padding: spacing[4],
    borderRadius: 8,
    alignItems: 'center',
  },
  actionButtonText: {
    color: '#fff',
    ...typography.textVariants.bodyLg,
    fontWeight: 'bold',
  },
});










