import React, { useState } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { DshCancelReason } from '../../types/dsh';
import { colors } from '../../../lib/tokens';


interface CancelOrderModalProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: (reasonId: string, note?: string) => Promise<void>;
  reasons: DshCancelReason[];
  loading?: boolean;
}

export const CancelOrderModal: React.FC<CancelOrderModalProps> = ({
  visible,
  onClose,
  onConfirm,
  reasons,
  loading = false,
}) => {
  const [selectedReason, setSelectedReason] = useState<DshCancelReason | null>(
    null,
  );
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleConfirm = async () => {
    if (!selectedReason) {
      return;
    }

    setSubmitting(true);
    try {
      await onConfirm(
        selectedReason.id,
        selectedReason.requiresNote ? note.trim() : undefined,
      );
      // Reset on success
      setSelectedReason(null);
      setNote('');
      onClose();
    } catch (error) {
      // Error handled by parent
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setSelectedReason(null);
    setNote('');
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={handleClose}>
      <View style={styles.overlay}>
        <View style={styles.modalContent}>
          <Text style={styles.title}>إلغاء الطلب</Text>
          <Text style={styles.subtitle}>الرجاء اختيار سبب الإلغاء</Text>

          {loading && (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="small" color={colors.primary.main} />
            </View>
          )}

          {!loading && (
            <FlatList
              data={reasons}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.reasonCard,
                    selectedReason?.id === item.id && styles.reasonCardSelected,
                  ]}
                  onPress={() => setSelectedReason(item)}>
                  <Text style={styles.reasonText}>{item.labelAr}</Text>
                </TouchableOpacity>
              )}
              keyExtractor={item => item.id}
              style={styles.reasonsList}
            />
          )}

          {selectedReason?.requiresNote && (
            <View style={styles.noteSection}>
              <Text style={styles.noteLabel}>ملاحظة (مطلوبة)</Text>
              <TextInput
                style={styles.noteInput}
                placeholder="اكتب ملاحظتك..."
                placeholderTextColor={colors.neutral.muted}
                value={note}
                onChangeText={setNote}
                multiline
                numberOfLines={3}
                textAlign="right"
                textAlignVertical="top"
              />
            </View>
          )}

          <View style={styles.actions}>
            <TouchableOpacity
              style={[styles.button, styles.cancelButton]}
              onPress={handleClose}>
              <Text style={styles.cancelButtonText}>إلغاء</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.button,
                styles.confirmButton,
                (!selectedReason ||
                  (selectedReason.requiresNote && !note.trim()) ||
                  submitting) &&
                  styles.buttonDisabled,
              ]}
              onPress={handleConfirm}
              disabled={
                !selectedReason ||
                (selectedReason.requiresNote && !note.trim()) ||
                submitting
              }>
              {submitting ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.confirmButtonText}>تأكيد الإلغاء</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: padding: spacing[6],
    maxHeight: '80%',
  },
  title: {
    ...typography.textVariants.subheadingLg,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: spacing[2],
    textAlign: 'right',
  },
  subtitle: {
    ...typography.textVariants.bodyMd,
    color: colors.neutral.textSubtle,
    marginBottom: spacing[4],
    textAlign: 'right',
  },
  loadingContainer: {
    padding: 32,
    alignItems: 'center',
  },
  reasonsList: {
    maxHeight: 300,
    marginBottom: spacing[4],
  },
  reasonCard: {
    padding: padding: spacing[4],
    marginBottom: spacing[2],
    borderWidth: 1,
    borderColor: colors.neutral.border,
    borderRadius: 8,
    backgroundColor: colors.neutral.backgroundAlt,
  },
  reasonCardSelected: {
    borderColor: colors.primary.main,
    backgroundColor: colors.primary.surface,
  },
  reasonText: {
    ...typography.textVariants.bodyMd,
    color: '#000',
    textAlign: 'right',
  },
  noteSection: {
    marginBottom: spacing[4],
  },
  noteLabel: {
    ...typography.textVariants.bodyMd,
    fontWeight: '600',
    color: '#000',
    marginBottom: spacing[2],
    textAlign: 'right',
  },
  noteInput: {
    borderWidth: 1,
    borderColor: colors.neutral.border,
    borderRadius: 8,
    padding: padding: spacing[3],
    ...typography.textVariants.bodyMd,
    minHeight: 80,
    textAlign: 'right',
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    flex: 1,
    padding: padding: spacing[4],
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: colors.neutral.background,
  },
  cancelButtonText: {
    color: colors.neutral.textSubtle,
    ...typography.textVariants.bodyLg,
    fontWeight: '600',
  },
  confirmButton: {
    backgroundColor: colors.semantic.error,
  },
  confirmButtonText: {
    color: '#fff',
    ...typography.textVariants.bodyLg,
    fontWeight: '600',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
});












