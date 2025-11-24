import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAmnStore } from '../../store/amnStore';
import { CreateQuoteRequest } from '../../types/amn';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { colors } from '../../../lib/tokens';


export const AmnQuoteScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { createQuote, quotesLoading, selectedQuote } = useAmnStore();
  const [pickupQuery, setPickupQuery] = useState('');
  const [dropoffQuery, setDropoffQuery] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleCreateQuote = async () => {
    if (!pickupQuery.trim() || !dropoffQuery.trim()) {
      Alert.alert('خطأ', 'الرجاء إدخال نقاط الانطلاق والوصول');
      return;
    }

    setSubmitting(true);
    try {
      const request: CreateQuoteRequest = {
        pickupLocation: {
          name: pickupQuery,
          nameAr: pickupQuery,
          address: pickupQuery,
          addressAr: pickupQuery,
          coordinates: { lat: 0, lng: 0 }, // TODO: Get from place search
        },
        dropoffLocation: {
          name: dropoffQuery,
          nameAr: dropoffQuery,
          address: dropoffQuery,
          addressAr: dropoffQuery,
          coordinates: { lat: 0, lng: 0 }, // TODO: Get from place search
        },
      };

      const quote = await createQuote(request);
      Alert.alert('نجح', 'تم إنشاء عرض السعر', [
        {
          text: 'حسناً',
          onPress: () => {
            navigation.navigate('AmnTripDetails', { tripId: '' }); // TODO: Navigate to trip creation
          },
        },
      ]);
    } catch (error: any) {
      Alert.alert('خطأ', error.message || 'فشل إنشاء عرض السعر');
    } finally {
      setSubmitting(false);
    }
  };

  if (quotesLoading) {
    return <LoadingSpinner message="جاري حساب السعر..." />;
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>طلب عرض سعر</Text>

        <Text style={styles.label}>نقطة الانطلاق</Text>
        <TextInput
          style={styles.input}
          placeholder="أدخل نقطة الانطلاق"
          placeholderTextColor={colors.neutral.muted}
          value={pickupQuery}
          onChangeText={setPickupQuery}
          textAlign="right"
        />

        <Text style={styles.label}>نقطة الوصول</Text>
        <TextInput
          style={styles.input}
          placeholder="أدخل نقطة الوصول"
          placeholderTextColor={colors.neutral.muted}
          value={dropoffQuery}
          onChangeText={setDropoffQuery}
          textAlign="right"
        />
      </View>

      {selectedQuote && (
        <View style={styles.quoteSection}>
          <Text style={styles.quoteTitle}>عرض السعر</Text>
          <Text style={styles.quotePrice}>
            {selectedQuote.estimatedPrice.toFixed(2)} {selectedQuote.currency}
          </Text>
          <Text style={styles.quoteDistance}>
            المسافة: {selectedQuote.estimatedDistance.toFixed(2)} كم
          </Text>
          <Text style={styles.quoteDuration}>
            المدة: {Math.round(selectedQuote.estimatedDuration / 60)} دقيقة
          </Text>
        </View>
      )}

      <View style={styles.actions}>
        <TouchableOpacity
          style={[
            styles.submitButton,
            submitting && styles.submitButtonDisabled,
          ]}
          onPress={handleCreateQuote}
          disabled={submitting}>
          {submitting ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.submitButtonText}>طلب عرض السعر</Text>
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
  label: {
    ...typography.textVariants.bodyMd,
    fontWeight: '600',
    color: '#000',
    marginBottom: spacing[2],
    marginTop: 12,
    textAlign: 'right',
  },
  input: {
    borderWidth: 1,
    borderColor: colors.neutral.border,
    borderRadius: 8,
    padding: padding: spacing[3],
    ...typography.textVariants.bodyMd,
    backgroundColor: colors.neutral.backgroundAlt,
    textAlign: 'right',
  },
  quoteSection: {
    backgroundColor: colors.primary.surface,
    padding: padding: spacing[4],
    padding: padding: spacing[4],
    borderRadius: 12,
  },
  quoteTitle: {
    ...typography.textVariants.bodyLg,
    fontWeight: 'bold',
    color: colors.primary.main,
    marginBottom: spacing[2],
    textAlign: 'right',
  },
  quotePrice: {
    ...typography.textVariants.headingMd,
    fontWeight: 'bold',
    color: colors.primary.main,
    marginBottom: spacing[2],
    textAlign: 'right',
  },
  quoteDistance: {
    ...typography.textVariants.bodyMd,
    color: colors.neutral.textSubtle,
    marginBottom: 4,
    textAlign: 'right',
  },
  quoteDuration: {
    ...typography.textVariants.bodyMd,
    color: colors.neutral.textSubtle,
    textAlign: 'right',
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












