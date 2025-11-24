import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import { colors } from '../../../lib/tokens';


interface Address {
  id: string;
  title: string;
  address: string;
  city: string;
  region: string;
  isDefault: boolean;
}

export const AddressesScreen: React.FC = () => {
  const navigation = useNavigation();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchAddresses();
  }, []);

  const fetchAddresses = async () => {
    setLoading(true);
    // TODO: Fetch from API
    setTimeout(() => {
      setAddresses([]);
      setLoading(false);
    }, 1000);
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchAddresses();
    setRefreshing(false);
  };

  const handleAddAddress = () => {
    // TODO: Navigate to add address screen
    Alert.alert('معلومات', 'شاشة إضافة عنوان قريباً');
  };

  const handleEditAddress = (address: Address) => {
    // TODO: Navigate to edit address screen
    Alert.alert('معلومات', 'شاشة تعديل عنوان قريباً');
  };

  const handleDeleteAddress = (address: Address) => {
    Alert.alert('حذف العنوان', 'هل تريد حذف هذا العنوان؟', [
      { text: 'إلغاء', style: 'cancel' },
      {
        text: 'حذف',
        style: 'destructive',
        onPress: () => {
          // TODO: Delete address
          setAddresses(addresses.filter(a => a.id !== address.id));
        },
      },
    ]);
  };

  const renderAddress = ({ item }: { item: Address }) => (
    <View style={styles.addressCard}>
      <View style={styles.addressInfo}>
        <View style={styles.addressHeader}>
          <Text style={styles.addressTitle}>{item.title}</Text>
          {item.isDefault && (
            <View style={styles.defaultBadge}>
              <Text style={styles.defaultBadgeText}>افتراضي</Text>
            </View>
          )}
        </View>
        <Text style={styles.addressText}>{item.address}</Text>
        <Text style={styles.addressLocation}>
          {item.city}, {item.region}
        </Text>
      </View>
      <View style={styles.addressActions}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => handleEditAddress(item)}>
          <Text style={styles.actionButtonText}>تعديل</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, styles.deleteButton]}
          onPress={() => handleDeleteAddress(item)}>
          <Text style={[styles.actionButtonText, styles.deleteButtonText]}>
            حذف
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading && addresses.length === 0) {
    return <LoadingSpinner message="جاري التحميل..." />;
  }

  return (
    <View style={styles.container}>
      {addresses.length === 0 ? (
        <EmptyState title="لا توجد عناوين" message="أضف عنواناً للبدء" />
      ) : (
        <FlatList
          data={addresses}
          renderItem={renderAddress}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
          }
        />
      )}

      <TouchableOpacity style={styles.addButton} onPress={handleAddAddress}>
        <Text style={styles.addButtonText}>+ إضافة عنوان</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.neutral.background,
  },
  listContainer: {
    padding: padding: spacing[4],
  },
  addressCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: padding: spacing[4],
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  addressInfo: {
    marginBottom: 12,
  },
  addressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing[2],
  },
  addressTitle: {
    ...typography.textVariants.bodyLg,
    fontWeight: '600',
    color: '#000',
    textAlign: 'right',
  },
  defaultBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    backgroundColor: colors.semantic.successSurface,
  },
  defaultBadgeText: {
    ...typography.textVariants.micro,
    color: colors.semantic.success,
    fontWeight: '600',
  },
  addressText: {
    ...typography.textVariants.bodyMd,
    color: colors.neutral.textSubtle,
    marginBottom: 4,
    textAlign: 'right',
  },
  addressLocation: {
    ...typography.textVariants.caption,
    color: colors.neutral.muted,
    textAlign: 'right',
  },
  addressActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: colors.neutral.surface,
  },
  actionButtonText: {
    ...typography.textVariants.caption,
    color: colors.primary.main,
    fontWeight: '600',
  },
  deleteButton: {
    backgroundColor: colors.semantic.errorSurface,
  },
  deleteButtonText: {
    color: colors.semantic.error,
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
    ...typography.textVariants.bodyLg,
    fontWeight: '600',
  },
});












