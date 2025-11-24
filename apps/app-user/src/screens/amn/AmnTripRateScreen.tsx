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
import { useAmnStore } from '../../store/amnStore';
import { RateTripRequest } from '../../types/amn';
import { colors } from '../../../lib/tokens';


export const AmnTripRateScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { tripId } = route.params as { tripId: string };
  const { rateTrip } = useAmnStore();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (rating === 0) {
      Alert.alert('خطأ', 'الرجاء اختيار التقييم');
      return;
    }

    setSubmitting(true);
    try {
      const request: RateTripRequest = {
        rating,
        comment: comment.trim() || undefined,
      };
      await rateTrip(tripId, request);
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

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>تقييم الرحلة</Text>

        <Text style={styles.label}>التقييم</Text>
        <View style={styles.ratingContainer}>
          {[1, 2, 3, 4, 5].map(star => (
            <TouchableOpacity
              key={star}
              onPress={() => setRating(star)}
              style={styles.starButton}>
              <Text style={styles.starText}>{star <= rating ? '⭐' : '☆'}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>تعليق (اختياري)</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="اكتب تعليقك..."
          placeholderTextColor={colors.neutral.muted}
          value={comment}
          onChangeText={setComment}
          multiline
          numberOfLines={4}
          textAlign="right"
          textAlignVertical="top"
        />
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
    marginBottom: 12,
    marginTop: 12,
    textAlign: 'right',
  },
  ratingContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    marginBottom: spacing[4],
  },
  starButton: {
    padding: padding: spacing[2],
  },
  starText: {
    ...typography.textVariants.displayLg,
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
    minHeight: 100,
    textAlignVertical: 'top',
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












