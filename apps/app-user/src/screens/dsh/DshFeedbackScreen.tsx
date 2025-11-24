import React, { useState } from 'react';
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
import { useDshStore } from '../../store/dshStore';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { colors } from '../../../lib/tokens';


export const DshFeedbackScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { orderId } = route.params as { orderId: string };
  const { selectedOrder, fetchOrderDetails, submitFeedback, ordersLoading } =
    useDshStore();

  const [partnerRating, setPartnerRating] = useState<number | undefined>();
  const [captainRating, setCaptainRating] = useState<number | undefined>();
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  React.useEffect(() => {
    if (!selectedOrder || selectedOrder.id !== orderId) {
      fetchOrderDetails(orderId);
    }
  }, [orderId, selectedOrder, fetchOrderDetails]);

  const handleSubmit = async () => {
    if (!partnerRating && !captainRating) {
      Alert.alert('خطأ', 'الرجاء تقييم المتجر أو الكابتن على الأقل');
      return;
    }

    setSubmitting(true);
    try {
      await submitFeedback(orderId, {
        partnerRating,
        captainRating,
        comment: comment.trim() || undefined,
      });
      Alert.alert('نجح', 'تم إرسال التقييم بنجاح', [
        {
          text: 'حسناً',
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (error: any) {
      Alert.alert('خطأ', error.message || 'فشل إرسال التقييم');
    } finally {
      setSubmitting(false);
    }
  };

  const renderStarRating = (
    rating: number | undefined,
    onRatingChange: (rating: number) => void,
    label: string,
  ) => (
    <View style={styles.ratingSection}>
      <Text style={styles.ratingLabel}>{label}</Text>
      <View style={styles.starsContainer}>
        {[1, 2, 3, 4, 5].map(star => (
          <TouchableOpacity
            key={star}
            onPress={() => onRatingChange(star)}
            style={styles.starButton}>
            <Text style={styles.star}>
              {rating && star <= rating ? '⭐' : '☆'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      {rating && (
        <Text style={styles.ratingText}>
          {rating === 1
            ? 'سيء جداً'
            : rating === 2
              ? 'سيء'
              : rating === 3
                ? 'متوسط'
                : rating === 4
                  ? 'جيد'
                  : 'ممتاز'}
        </Text>
      )}
    </View>
  );

  if (ordersLoading && !selectedOrder) {
    return <LoadingSpinner message="جاري التحميل..." />;
  }

  if (!selectedOrder) {
    return null;
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>تقييم الطلب</Text>
        <Text style={styles.orderNumber}>طلب #{selectedOrder.orderNumber}</Text>

        {renderStarRating(partnerRating, setPartnerRating, 'تقييم المتجر')}

        {selectedOrder.channel === 'platform' &&
          renderStarRating(captainRating, setCaptainRating, 'تقييم الكابتن')}

        <View style={styles.commentSection}>
          <Text style={styles.commentLabel}>تعليقك (اختياري)</Text>
          <TextInput
            style={styles.commentInput}
            placeholder="اكتب تعليقك هنا..."
            placeholderTextColor={colors.neutral.muted}
            value={comment}
            onChangeText={setComment}
            multiline
            numberOfLines={6}
            textAlign="right"
            textAlignVertical="top"
            maxLength={500}
          />
          <Text style={styles.charCount}>{comment.length}/500</Text>
        </View>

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
            <Text style={styles.submitButtonText}>إرسال التقييم</Text>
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
    padding: padding: spacing[4],
    borderRadius: 12,
  },
  sectionTitle: {
    ...typography.textVariants.subheadingLg,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: spacing[2],
    textAlign: 'right',
  },
  orderNumber: {
    ...typography.textVariants.bodyMd,
    color: colors.neutral.textSubtle,
    marginBottom: spacing[6],
    textAlign: 'right',
  },
  ratingSection: {
    marginBottom: spacing[8],
  },
  ratingLabel: {
    ...typography.textVariants.bodyLg,
    fontWeight: '600',
    color: '#000',
    marginBottom: 12,
    textAlign: 'right',
  },
  starsContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    marginBottom: spacing[2],
  },
  starButton: {
    padding: padding: spacing[1],
  },
  star: {
    ...typography.textVariants.displayLg,
  },
  ratingText: {
    ...typography.textVariants.bodyMd,
    color: colors.neutral.textSubtle,
    textAlign: 'right',
  },
  commentSection: {
    marginBottom: spacing[6],
  },
  commentLabel: {
    ...typography.textVariants.bodyLg,
    fontWeight: '600',
    color: '#000',
    marginBottom: 12,
    textAlign: 'right',
  },
  commentInput: {
    borderWidth: 1,
    borderColor: colors.neutral.border,
    borderRadius: 8,
    padding: padding: spacing[4],
    ...typography.textVariants.bodyMd,
    minHeight: 120,
    textAlign: 'right',
    marginBottom: spacing[2],
  },
  charCount: {
    ...typography.textVariants.caption,
    color: colors.neutral.muted,
    textAlign: 'right',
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












