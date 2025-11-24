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
import { useDshStore } from '../../store/dshStore';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { ErrorView } from '../../components/common/ErrorView';
import { UpdateOrderRequest } from '../../types/dsh';
import { colors } from '../../../lib/tokens';


export const DshOrderUpdateScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { orderId } = route.params as { orderId: string };
  const {
    selectedOrder,
    fetchOrderDetails,
    updateOrder,
    fetchSlots,
    slots,
    slotsLoading,
    ordersLoading,
    ordersError,
  } = useDshStore();

  const [notes, setNotes] = useState('');
  const [selectedSlotId, setSelectedSlotId] = useState<string | undefined>();
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (!selectedOrder || selectedOrder.id !== orderId) {
      fetchOrderDetails(orderId);
    }
    if (selectedOrder?.channel === 'platform') {
      fetchSlots();
    }
    if (selectedOrder) {
      setNotes(selectedOrder.deliveryAddress?.address || '');
      setSelectedSlotId(selectedOrder.slotId);
    }
  }, [orderId, selectedOrder, fetchOrderDetails, fetchSlots]);

  const handleUpdate = async () => {
    if (!selectedOrder) {
      return;
    }

    const canUpdate =
      selectedOrder.status === 'pending' ||
      selectedOrder.status === 'quote_received' ||
      selectedOrder.status === 'confirmed';

    if (!canUpdate) {
      Alert.alert('خطأ', 'لا يمكن تعديل الطلب في هذه المرحلة');
      return;
    }

    setUpdating(true);
    try {
      const updateRequest: UpdateOrderRequest = {
        notes: notes.trim() || undefined,
        slotId: selectedSlotId,
      };

      await updateOrder(orderId, updateRequest);
      Alert.alert('نجح', 'تم تحديث الطلب بنجاح', [
        {
          text: 'حسناً',
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (error: any) {
      Alert.alert('خطأ', error.message || 'فشل تحديث الطلب');
    } finally {
      setUpdating(false);
    }
  };

  const formatTime = (timeString: string): string => {
    const date = new Date(timeString);
    return date.toLocaleTimeString('ar-YE', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (ordersLoading && !selectedOrder) {
    return <LoadingSpinner message="جاري التحميل..." />;
  }

  if (ordersError) {
    return (
      <ErrorView
        message={ordersError}
        onRetry={() => fetchOrderDetails(orderId)}
      />
    );
  }

  if (!selectedOrder) {
    return null;
  }

  const canUpdate =
    selectedOrder.status === 'pending' ||
    selectedOrder.status === 'quote_received' ||
    selectedOrder.status === 'confirmed';

  if (!canUpdate) {
    return (
      <View style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>
            لا يمكن تعديل الطلب في هذه المرحلة
          </Text>
          <Text style={styles.errorSubtext}>
            يمكن تعديل الطلب فقط في مراحل: قيد الانتظار، تم التسعير، أو مؤكد
          </Text>
        </View>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>تعديل الطلب</Text>
        <Text style={styles.orderNumber}>طلب #{selectedOrder.orderNumber}</Text>
      </View>

      {selectedOrder.channel === 'platform' && slots.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>فترة التوصيل</Text>
          {slotsLoading && (
            <ActivityIndicator
              size="small"
              color={colors.primary.main}
              style={styles.loader}
            />
          )}
          {slots.map(slot => (
            <TouchableOpacity
              key={slot.id}
              style={[
                styles.slotCard,
                selectedSlotId === slot.id && styles.slotCardSelected,
                !slot.available && styles.slotCardDisabled,
              ]}
              onPress={() => slot.available && setSelectedSlotId(slot.id)}
              disabled={!slot.available}>
              <View style={styles.slotInfo}>
                <Text style={styles.slotTime}>
                  {formatTime(slot.startTime)} - {formatTime(slot.endTime)}
                </Text>
                {slot.capacity && slot.booked !== undefined && (
                  <Text style={styles.slotCapacity}>
                    {slot.booked}/{slot.capacity} محجوز
                  </Text>
                )}
              </View>
              {!slot.available && (
                <Text style={styles.slotUnavailable}>غير متاح</Text>
              )}
            </TouchableOpacity>
          ))}
        </View>
      )}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>ملاحظات إضافية</Text>
        <TextInput
          style={styles.notesInput}
          placeholder="أضف ملاحظات للطلب..."
          placeholderTextColor={colors.neutral.muted}
          value={notes}
          onChangeText={setNotes}
          multiline
          numberOfLines={4}
          textAlign="right"
          textAlignVertical="top"
          maxLength={500}
        />
        <Text style={styles.charCount}>{notes.length}/500</Text>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.updateButton, updating && styles.updateButtonDisabled]}
          onPress={handleUpdate}
          disabled={updating}>
          {updating ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.updateButtonText}>حفظ التعديلات</Text>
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
    marginBottom: spacing[2],
    textAlign: 'right',
  },
  orderNumber: {
    ...typography.textVariants.bodyMd,
    color: colors.neutral.textSubtle,
    textAlign: 'right',
  },
  loader: {
    marginVertical: 16,
  },
  slotCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: padding: spacing[4],
    marginBottom: spacing[2],
    borderWidth: 1,
    borderColor: colors.neutral.border,
    borderRadius: 8,
    backgroundColor: colors.neutral.backgroundAlt,
  },
  slotCardSelected: {
    borderColor: colors.primary.main,
    backgroundColor: colors.primary.surface,
  },
  slotCardDisabled: {
    opacity: 0.5,
  },
  slotInfo: {
    flex: 1,
  },
  slotTime: {
    ...typography.textVariants.bodyMd,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
    textAlign: 'right',
  },
  slotCapacity: {
    ...typography.textVariants.caption,
    color: colors.neutral.textSubtle,
    textAlign: 'right',
  },
  slotUnavailable: {
    ...typography.textVariants.caption,
    color: colors.semantic.error,
    fontWeight: '600',
  },
  notesInput: {
    borderWidth: 1,
    borderColor: colors.neutral.border,
    borderRadius: 8,
    padding: padding: spacing[4],
    ...typography.textVariants.bodyMd,
    minHeight: 100,
    textAlign: 'right',
    marginBottom: spacing[2],
  },
  charCount: {
    ...typography.textVariants.caption,
    color: colors.neutral.muted,
    textAlign: 'right',
  },
  actions: {
    padding: padding: spacing[4],
    paddingBottom: 32,
  },
  updateButton: {
    backgroundColor: colors.primary.main,
    padding: padding: spacing[4],
    borderRadius: 8,
    alignItems: 'center',
  },
  updateButtonDisabled: {
    opacity: 0.6,
  },
  updateButtonText: {
    color: '#fff',
    ...typography.textVariants.bodyLg,
    fontWeight: '600',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  errorText: {
    ...typography.textVariants.subheadingMd,
    fontWeight: '600',
    color: colors.semantic.error,
    marginBottom: spacing[2],
    textAlign: 'center',
  },
  errorSubtext: {
    ...typography.textVariants.bodyMd,
    color: colors.neutral.textSubtle,
    textAlign: 'center',
    lineHeight: 20,
  },
});












