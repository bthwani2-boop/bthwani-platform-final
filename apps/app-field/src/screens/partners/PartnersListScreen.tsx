import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { partnerService } from '../../services/partner/partnerService';
import { Partner } from '../../types/partner';
import { colors } from '../../../lib/tokens';


export const PartnersListScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<any>();
  const [loading, setLoading] = useState(true);
  const [partners, setPartners] = useState<Partner[]>([]);

  useEffect(() => {
    loadPartners();
  }, []);

  const loadPartners = async () => {
    try {
      setLoading(true);
      const response = await partnerService.getPartners(undefined, 1, 20);
      setPartners(response.data || []);
    } catch (error) {
      console.error('Error loading partners:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderPartner = ({ item }: { item: Partner }) => (
    <TouchableOpacity
      style={styles.partnerCard}
      onPress={() => navigation.navigate('PartnerDetails', { partnerId: item.id })}
    >
      <Text style={styles.partnerName}>{item.businessName || item.name || item.phoneNumber}</Text>
      <Text style={styles.partnerStatus}>{t(`partners.status.${item.status}`)}</Text>
      <Text style={styles.partnerPhone}>{item.phoneNumber}</Text>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary.main} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.addButton}
        onPress={() => navigation.navigate('PartnerIntake')}
      >
        <Text style={styles.addButtonText}>{t('partners.intake')}</Text>
      </TouchableOpacity>
      <FlatList
        data={partners}
        renderItem={renderPartner}
        keyExtractor={(item) => item.id}
        refreshing={loading}
        onRefresh={loadPartners}
      />
    </View>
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
  addButton: {
    backgroundColor: colors.primary.main,
    padding: padding: spacing[4],
    padding: padding: spacing[4],
    borderRadius: 8,
    alignItems: 'center',
  },
  addButtonText: {
    color: '#fff',
    ...typography.textVariants.subheadingMd,
    fontWeight: 'bold',
  },
  partnerCard: {
    backgroundColor: '#fff',
    padding: padding: spacing[4],
    padding: padding: spacing[2],
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.neutral.border,
  },
  partnerName: {
    ...typography.textVariants.subheadingMd,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  partnerStatus: {
    ...typography.textVariants.bodyMd,
    color: colors.neutral.textSubtle,
    marginBottom: 4,
  },
  partnerPhone: {
    ...typography.textVariants.bodyMd,
    color: colors.neutral.muted,
  },
});










