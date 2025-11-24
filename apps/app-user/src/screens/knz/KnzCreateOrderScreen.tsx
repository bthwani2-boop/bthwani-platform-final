import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useKnzStore } from '../../store/knzStore';
import { CreateOrderRequest } from '../../types/knz';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { ErrorView } from '../../components/common/ErrorView';
import { colors } from '../../../lib/tokens';


export const KnzCreateOrderScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { listingId } = route.params as { listingId: string };
  const {
    selectedListing,
    listingsLoading,
    listingsError,
    fetchListingDetails,
    createOrder,
  } = useKnzStore();
  const [quantity, setQuantity] = useState(1);
  const [shippingAddress, setShippingAddress] = useState('');
  const [shippingCity, setShippingCity] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchListingDetails(listingId);
  }, [listingId, fetchListingDetails]);

  const handleCreateOrder = async () => {
    if (!selectedListing) {
      return;
    }

    if (quantity <= 0) {
      Alert.alert('خطأ', 'الكمية يجب أن تكون أكبر من صفر');
      return;
    }

    setSubmitting(true);
    try {
      const orderRequest: CreateOrderRequest = {
        listingId,
        quantity,
        shippingAddress: shippingAddress.trim()
          ? {
              address: shippingAddress.trim(),
              city: shippingCity.trim() || 'غير محدد',
              phoneNumber: phoneNumber.trim() || undefined,
            }
          : undefined,
      };

      const order = await createOrder(orderRequest);
      Alert.alert('نجح', 'تم إنشاء الطلب بنجاح', [
        {
          text: 'حسناً',
          onPress: () => {
            navigation.navigate('KnzOrders' as never);
          },
        },
      ]);
    } catch (error: any) {
      Alert.alert('خطأ', error.message || 'فشل إنشاء الطلب');
    } finally {
      setSubmitting(false);
    }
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

  const total = selectedListing.price * quantity;

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>معلومات القائمة</Text>
        <Text style={styles.listingTitle}>{selectedListing.titleAr}</Text>
        <Text style={styles.listingPrice}>
          {selectedListing.price.toFixed(2)} {selectedListing.currency}
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>الكمية</Text>
        <View style={styles.quantityControls}>
          <TouchableOpacity
            style={styles.quantityButton}
            onPress={() => setQuantity(Math.max(1, quantity - 1))}>
            <Text style={styles.quantityButtonText}>-</Text>
          </TouchableOpacity>
          <Text style={styles.quantityText}>{quantity}</Text>
          <TouchableOpacity
            style={styles.quantityButton}
            onPress={() => setQuantity(quantity + 1)}>
            <Text style={styles.quantityButtonText}>+</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>عنوان الشحن (اختياري)</Text>
        <TextInput
          style={styles.input}
          placeholder="العنوان"
          placeholderTextColor={colors.neutral.muted}
          value={shippingAddress}
          onChangeText={setShippingAddress}
          textAlign="right"
        />
        <TextInput
          style={styles.input}
          placeholder="المدينة"
          placeholderTextColor={colors.neutral.muted}
          value={shippingCity}
          onChangeText={setShippingCity}
          textAlign="right"
        />
        <TextInput
          style={styles.input}
          placeholder="رقم الهاتف"
          placeholderTextColor={colors.neutral.muted}
          value={phoneNumber}
          onChangeText={setPhoneNumber}
          keyboardType="phone-pad"
          textAlign="right"
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>الملخص</Text>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>السعر الوحدة:</Text>
          <Text style={styles.summaryValue}>
            {selectedListing.price.toFixed(2)} {selectedListing.currency}
          </Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>الكمية:</Text>
          <Text style={styles.summaryValue}>{quantity}</Text>
        </View>
        <View style={[styles.summaryRow, styles.totalRow]}>
          <Text style={styles.totalLabel}>الإجمالي:</Text>
          <Text style={styles.totalValue}>
            {total.toFixed(2)} {selectedListing.currency}
          </Text>
        </View>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={[
            styles.submitButton,
            submitting && styles.submitButtonDisabled,
          ]}
          onPress={handleCreateOrder}
          disabled={submitting}>
          {submitting ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.submitButtonText}>إنشاء الطلب</Text>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.neutral.background,
  },
  section: {
    backgroundColor: '#fff',
    padding: padding: spacing[4],
    marginBottom: 12,
  },
  sectionTitle: {
    ...typography.textVariants.subheadingMd,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: spacing[4],
    textAlign: 'right',
  },
  listingTitle: {
    ...typography.textVariants.bodyLg,
    fontWeight: '600',
    color: '#000',
    marginBottom: spacing[2],
    textAlign: 'right',
  },
  listingPrice: {
    ...typography.textVariants.subheadingMd,
    fontWeight: 'bold',
    color: colors.primary.main,
    textAlign: 'right',
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  quantityButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.neutral.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityButtonText: {
    ...typography.textVariants.subheadingLg,
    fontWeight: 'bold',
    color: '#000',
  },
  quantityText: {
    ...typography.textVariants.subheadingLg,
    fontWeight: 'bold',
    color: '#000',
    minWidth: 40,
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: colors.neutral.border,
    borderRadius: 8,
    padding: padding: spacing[3],
    ...typography.textVariants.bodyMd,
    backgroundColor: colors.neutral.backgroundAlt,
    marginBottom: 12,
    textAlign: 'right',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing[2],
  },
  summaryLabel: {
    ...typography.textVariants.bodyMd,
    color: colors.neutral.textSubtle,
    textAlign: 'right',
  },
  summaryValue: {
    ...typography.textVariants.bodyMd,
    color: '#000',
    textAlign: 'right',
  },
  totalRow: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 2,
    borderTopColor: colors.primary.main,
  },
  totalLabel: {
    ...typography.textVariants.subheadingMd,
    fontWeight: 'bold',
    color: '#000',
  },
  totalValue: {
    ...typography.textVariants.subheadingMd,
    fontWeight: 'bold',
    color: colors.primary.main,
  },
  actions: {
    padding: padding: spacing[4],
    paddingBottom: 32,
  },
  submitButton: {
    backgroundColor: colors.primary.main,
    padding: padding: spacing[4],
    borderRadius: 8,
    alignItems: 'center',
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: '#fff',
    ...typography.textVariants.bodyLg,
    fontWeight: '600',
  },
});












