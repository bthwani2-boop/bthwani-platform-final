import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Animated,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { useDshStore } from '../../store/dshStore';

type OrderType = 'restaurant' | 'grocery' | 'anything';

interface QuickOrderRequest {
  type: OrderType;
  description: string;
  notes?: string;
  estimatedBudget?: number;
}

/**
 * DshQuickOrderScreen - شاشة الطلب السريع (ثواني)
 * يسمح للمستخدم بكتابة طلبه بشكل حر وإرساله للمندوب
 * 
 * ميزانية النقرات: 2 نقرات (Home → FAB → هذه الشاشة → إرسال)
 */
export const DshQuickOrderScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<any>();
  const { createOrder } = useDshStore();

  const [orderType, setOrderType] = useState<OrderType>('restaurant');
  const [description, setDescription] = useState('');
  const [notes, setNotes] = useState('');
  const [budget, setBudget] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const descriptionRef = useRef<TextInput>(null);
  const successAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Focus on description input on mount
    setTimeout(() => {
      descriptionRef.current?.focus();
    }, 300);
  }, []);

  const orderTypes: { key: OrderType; icon: string; label: string; placeholder: string }[] = [
    {
      key: 'restaurant',
      icon: '🍕',
      label: 'مطعم',
      placeholder: 'مثال: بيتزا بيبروني كبيرة من أقرب مطعم',
    },
    {
      key: 'grocery',
      icon: '🛒',
      label: 'بقالة',
      placeholder: 'مثال: حليب، خبز، بيض من أقرب بقالة',
    },
    {
      key: 'anything',
      icon: '📦',
      label: 'أي شيء',
      placeholder: 'مثال: شحن رصيد، دواء من الصيدلية، أو أي طلب آخر',
    },
  ];

  const selectedType = orderTypes.find((t) => t.key === orderType)!;

  const handleSubmit = async () => {
    if (!description.trim()) {
      return;
    }

    setIsSubmitting(true);

    try {
      const request: QuickOrderRequest = {
        type: orderType,
        description: description.trim(),
        notes: notes.trim() || undefined,
        estimatedBudget: budget ? parseInt(budget, 10) : undefined,
      };

      // Create quick order
      const order = await createOrder({
        channel: 'thwani', // طلب ثواني
        type: request.type,
        description: request.description,
        notes: request.notes,
        estimatedBudget: request.estimatedBudget,
      });

      // Show success animation
      setShowSuccess(true);
      Animated.spring(successAnim, {
        toValue: 1,
        useNativeDriver: true,
      }).start();

      // Navigate to tracking after delay
      setTimeout(() => {
        navigation.replace('DshTracking', { orderId: order.id });
      }, 1500);
    } catch (error) {
      console.error('Quick order error:', error);
      setIsSubmitting(false);
    }
  };

  const canSubmit = description.trim().length >= 5;

  if (showSuccess) {
    return (
      <View style={styles.successContainer}>
        <Animated.View
          style={[
            styles.successContent,
            {
              transform: [
                {
                  scale: successAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.5, 1],
                  }),
                },
              ],
              opacity: successAnim,
            },
          ]}>
          <Text style={styles.successIcon}>✅</Text>
          <Text style={styles.successTitle}>تم إرسال طلبك!</Text>
          <Text style={styles.successMessage}>
            سيتم التواصل معك قريباً لتأكيد التفاصيل
          </Text>
          <ActivityIndicator
            size="small"
            color="#0066CC"
            style={styles.successLoader}
          />
        </Animated.View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerIcon}>⚡</Text>
          <Text style={styles.headerTitle}>طلب سريع (ثواني)</Text>
          <Text style={styles.headerSubtitle}>
            اكتب طلبك بأي طريقة وسنوصله لك
          </Text>
        </View>

        {/* Order Type Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>نوع الطلب</Text>
          <View style={styles.typeSelector}>
            {orderTypes.map((type) => (
              <TouchableOpacity
                key={type.key}
                style={[
                  styles.typeOption,
                  orderType === type.key && styles.typeOptionActive,
                ]}
                onPress={() => setOrderType(type.key)}
                activeOpacity={0.8}>
                <Text style={styles.typeIcon}>{type.icon}</Text>
                <Text
                  style={[
                    styles.typeLabel,
                    orderType === type.key && styles.typeLabelActive,
                  ]}>
                  {type.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Description Input */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>إيش تحتاج؟</Text>
          <View style={styles.inputContainer}>
            <TextInput
              ref={descriptionRef}
              style={styles.descriptionInput}
              placeholder={selectedType.placeholder}
              placeholderTextColor="#9CA3AF"
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              textAlign="right"
            />
            <Text style={styles.charCount}>
              {description.length}/500
            </Text>
          </View>
        </View>

        {/* Notes Input */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>ملاحظات إضافية (اختياري)</Text>
          <TextInput
            style={styles.notesInput}
            placeholder="مثال: بدون بصل، أو اتصل قبل الوصول"
            placeholderTextColor="#9CA3AF"
            value={notes}
            onChangeText={setNotes}
            textAlign="right"
          />
        </View>

        {/* Budget Input */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>الميزانية التقريبية (اختياري)</Text>
          <View style={styles.budgetContainer}>
            <TextInput
              style={styles.budgetInput}
              placeholder="0"
              placeholderTextColor="#9CA3AF"
              value={budget}
              onChangeText={(text) => setBudget(text.replace(/[^0-9]/g, ''))}
              keyboardType="numeric"
              textAlign="center"
            />
            <Text style={styles.budgetCurrency}>ر.ي</Text>
          </View>
        </View>

        {/* Info Card */}
        <View style={styles.infoCard}>
          <Text style={styles.infoIcon}>💡</Text>
          <View style={styles.infoContent}>
            <Text style={styles.infoTitle}>كيف يعمل الطلب السريع؟</Text>
            <Text style={styles.infoText}>
              1. اكتب طلبك بأي طريقة{'\n'}
              2. سنرسل مندوب لتنفيذ طلبك{'\n'}
              3. سيتواصل معك المندوب لتأكيد التفاصيل والسعر{'\n'}
              4. يمكنك الموافقة أو الإلغاء قبل الدفع
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Submit Button */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.submitButton, !canSubmit && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={!canSubmit || isSubmitting}
          activeOpacity={0.9}>
          {isSubmitting ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <>
              <Text style={styles.submitButtonText}>إرسال الطلب</Text>
              <Text style={styles.submitButtonIcon}>⚡</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 100,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
    paddingVertical: 16,
  },
  headerIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
    textAlign: 'center',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
    textAlign: 'right',
  },
  typeSelector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  typeOption: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingVertical: 16,
    paddingHorizontal: 8,
    borderRadius: 12,
    marginHorizontal: 4,
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  typeOptionActive: {
    borderColor: '#0066CC',
    backgroundColor: '#E8F0F8',
  },
  typeIcon: {
    fontSize: 28,
    marginBottom: 8,
  },
  typeLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
  },
  typeLabelActive: {
    color: '#0066CC',
  },
  inputContainer: {
    position: 'relative',
  },
  descriptionInput: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#111827',
    minHeight: 120,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    lineHeight: 24,
  },
  charCount: {
    position: 'absolute',
    bottom: 8,
    left: 12,
    fontSize: 12,
    color: '#9CA3AF',
  },
  notesInput: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    fontSize: 14,
    color: '#111827',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  budgetContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    overflow: 'hidden',
  },
  budgetInput: {
    flex: 1,
    padding: 16,
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  budgetCurrency: {
    paddingHorizontal: 16,
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
    backgroundColor: '#F3F4F6',
    paddingVertical: 16,
  },
  infoCard: {
    flexDirection: 'row',
    backgroundColor: '#FEF3C7',
    borderRadius: 12,
    padding: 16,
    marginTop: 8,
  },
  infoIcon: {
    fontSize: 24,
    marginLeft: 12,
  },
  infoContent: {
    flex: 1,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#92400E',
    marginBottom: 8,
    textAlign: 'right',
  },
  infoText: {
    fontSize: 13,
    color: '#B45309',
    lineHeight: 22,
    textAlign: 'right',
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0066CC',
    paddingVertical: 16,
    borderRadius: 12,
  },
  submitButtonDisabled: {
    backgroundColor: '#9CA3AF',
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
    marginLeft: 8,
  },
  submitButtonIcon: {
    fontSize: 18,
  },
  successContainer: {
    flex: 1,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  successContent: {
    alignItems: 'center',
  },
  successIcon: {
    fontSize: 72,
    marginBottom: 24,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 12,
    textAlign: 'center',
  },
  successMessage: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 24,
  },
  successLoader: {
    marginTop: 16,
  },
});

export default DshQuickOrderScreen;

