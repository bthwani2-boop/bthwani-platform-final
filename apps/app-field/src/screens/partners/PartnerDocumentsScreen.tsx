import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useRoute } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { partnerService } from '../../services/partner/partnerService';
import { Document } from '../../types/partner';
import { colors } from '../../../lib/tokens';


export const PartnerDocumentsScreen: React.FC = () => {
  const { t } = useTranslation();
  const route = useRoute<{ params: { partnerId: string } }>();
  const [loading, setLoading] = useState(true);
  const [documents, setDocuments] = useState<Document[]>([]);

  useEffect(() => {
    loadDocuments();
  }, []);

  const loadDocuments = async () => {
    try {
      setLoading(true);
      const data = await partnerService.getDocuments(route.params.partnerId);
      setDocuments(data);
    } catch (error) {
      console.error('Error loading documents:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderDocument = ({ item }: { item: Document }) => (
    <View style={styles.documentCard}>
      <Text style={styles.documentName}>{item.name}</Text>
      <Text style={styles.documentType}>{item.type}</Text>
      <Text style={styles.documentStatus}>{item.status}</Text>
    </View>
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
      <FlatList
        data={documents}
        renderItem={renderDocument}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>لا توجد مستندات</Text>
          </View>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  documentCard: {
    backgroundColor: '#fff',
    padding: padding: spacing[4],
    padding: padding: spacing[2],
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.neutral.border,
  },
  documentName: {
    ...typography.textVariants.subheadingMd,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  documentType: {
    ...typography.textVariants.bodyMd,
    color: colors.neutral.textSubtle,
    marginBottom: 4,
  },
  documentStatus: {
    ...typography.textVariants.bodyMd,
    color: colors.primary.main,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    ...typography.textVariants.bodyLg,
    color: colors.neutral.textSubtle,
  },
});










