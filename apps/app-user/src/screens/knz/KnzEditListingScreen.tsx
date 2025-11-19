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
          placeholderTextColor="#999"
          value={formData.titleAr}
          onChangeText={text => setFormData({ ...formData, titleAr: text })}
          textAlign="right"
        />

        <Text style={styles.label}>الوصف (عربي)</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="أدخل وصف القائمة"
          placeholderTextColor="#999"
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
          placeholderTextColor="#999"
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
    backgroundColor: '#f5f5f5',
  },
  section: {
    backgroundColor: '#fff',
    padding: 16,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 16,
    textAlign: 'right',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
    marginBottom: 8,
    marginTop: 12,
    textAlign: 'right',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    backgroundColor: '#f9f9f9',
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
    borderColor: '#ddd',
    backgroundColor: '#f9f9f9',
  },
  categoryChipSelected: {
    borderColor: '#0066CC',
    backgroundColor: '#E6F2FF',
  },
  categoryChipText: {
    fontSize: 14,
    color: '#666',
  },
  categoryChipTextSelected: {
    color: '#0066CC',
    fontWeight: '600',
  },
  conditionButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  conditionButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    backgroundColor: '#f9f9f9',
    alignItems: 'center',
  },
  conditionButtonSelected: {
    borderColor: '#0066CC',
    backgroundColor: '#E6F2FF',
  },
  conditionButtonText: {
    fontSize: 14,
    color: '#666',
  },
  conditionButtonTextSelected: {
    color: '#0066CC',
    fontWeight: '600',
  },
  actions: {
    padding: 16,
    paddingBottom: 32,
  },
  submitButton: {
    backgroundColor: '#0066CC',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
