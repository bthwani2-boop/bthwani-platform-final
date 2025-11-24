import React, { useState, useEffect } from 'react';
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
import { useNavigation, useRoute } from '@react-navigation/native';
import { useKnzStore } from '../../store/knzStore';
import { UpdateListingRequest } from '../../types/knz';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { ErrorView } from '../../components/common/ErrorView';
import { colors } from '../../../lib/tokens';


export const KnzEditListingScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { listingId } = route.params as { listingId: string };
  const {
    selectedListing,
    listingsLoading,
    listingsError,
    fetchListingDetails,
    updateListing,
    fetchCategories,
    categories,
  } = useKnzStore();
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState<UpdateListingRequest>({
    titleAr: '',
    descriptionAr: '',
    price: 0,
    categoryId: '',
    condition: 'new',
  });

  useEffect(() => {
    fetchListingDetails(listingId);
    fetchCategories();
  }, [listingId, fetchListingDetails, fetchCategories]);

  useEffect(() => {
    if (selectedListing) {
      setFormData({
        titleAr: selectedListing.titleAr,
        descriptionAr: selectedListing.descriptionAr,
        price: selectedListing.price,
        categoryId: selectedListing.categoryId,
        condition: selectedListing.condition,
      });
    }
  }, [selectedListing]);

  const handleSubmit = async () => {
    if (!formData.titleAr?.trim()) {
      Alert.alert('خطأ', 'الرجاء إدخال العنوان');
      return;
    }

    setSubmitting(true);
    try {
      await updateListing(listingId, formData);
      Alert.alert('نجح', 'تم تحديث القائمة بنجاح', [
        {
          text: 'حسناً',
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (error: any) {
      Alert.alert('خطأ', error.message || 'فشل تحديث القائمة');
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

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>تعديل القائمة</Text>

        <Text style={styles.label}>العنوان (عربي)</Text>
        <TextInput
          style={styles.input}
          placeholder="أدخل عنوان القائمة"
          placeholderTextColor={colors.neutral.muted}
          value={formData.titleAr}
          onChangeText={text => setFormData({ ...formData, titleAr: text })}
          textAlign="right"
        />

        <Text style={styles.label}>الوصف (عربي)</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="أدخل وصف القائمة"
          placeholderTextColor={colors.neutral.muted}
          value={formData.descriptionAr}
          onChangeText={text =>
            setFormData({ ...formData, descriptionAr: text })
          }
          multiline
          numberOfLines={6}
          textAlign="right"
          textAlignVertical="top"
        />

        <Text style={styles.label}>السعر</Text>
        <TextInput
          style={styles.input}
          placeholder="0.00"
          placeholderTextColor={colors.neutral.muted}
          value={
            formData.price && formData.price > 0
              ? formData.price.toString()
              : ''
          }
          onChangeText={text => {
            const price = parseFloat(text) || 0;
            setFormData({ ...formData, price });
          }}
          keyboardType="decimal-pad"
          textAlign="right"
        />

        <Text style={styles.label}>الفئة</Text>
        <View style={styles.categoriesList}>
          {categories.map(category => (
            <TouchableOpacity
              key={category.id}
              style={[
                styles.categoryChip,
                formData.categoryId === category.id &&
                  styles.categoryChipSelected,
              ]}
              onPress={() =>
                setFormData({ ...formData, categoryId: category.id })
              }>
              <Text
                style={[
                  styles.categoryChipText,
                  formData.categoryId === category.id &&
                    styles.categoryChipTextSelected,
                ]}>
                {category.nameAr}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>الحالة</Text>
        <View style={styles.conditionButtons}>
          {(['new', 'used', 'refurbished'] as const).map(condition => (
            <TouchableOpacity
              key={condition}
              style={[
                styles.conditionButton,
                formData.condition === condition &&
                  styles.conditionButtonSelected,
              ]}
              onPress={() => setFormData({ ...formData, condition })}>
              <Text
                style={[
                  styles.conditionButtonText,
                  formData.condition === condition &&
                    styles.conditionButtonTextSelected,
                ]}>
                {condition === 'new'
                  ? 'جديد'
                  : condition === 'used'
                    ? 'مستعمل'
                    : 'مجدّد'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={[
            styles.submitButton,
            submitting && styles.submitButtonDisabled,
          ]}
          onPress={handleSubmit}
          disabled={submitting}>
          {submitting ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.submitButtonText}>حفظ التعديلات</Text>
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
  textArea: {
    minHeight: 120,
    textAlignVertical: 'top',
  },
  categoriesList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.neutral.border,
    backgroundColor: colors.neutral.backgroundAlt,
  },
  categoryChipSelected: {
    borderColor: colors.primary.main,
    backgroundColor: colors.primary.surface,
  },
  categoryChipText: {
    ...typography.textVariants.bodyMd,
    color: colors.neutral.textSubtle,
  },
  categoryChipTextSelected: {
    color: colors.primary.main,
    fontWeight: '600',
  },
  conditionButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  conditionButton: {
    flex: 1,
    padding: padding: spacing[3],
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.neutral.border,
    backgroundColor: colors.neutral.backgroundAlt,
    alignItems: 'center',
  },
  conditionButtonSelected: {
    borderColor: colors.primary.main,
    backgroundColor: colors.primary.surface,
  },
  conditionButtonText: {
    ...typography.textVariants.bodyMd,
    color: colors.neutral.textSubtle,
  },
  conditionButtonTextSelected: {
    color: colors.primary.main,
    fontWeight: '600',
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












