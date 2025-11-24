import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Alert,
} from 'react-native';
import { useRoute } from '@react-navigation/native';
import { useDshStore } from '../../store/dshStore';
import { DshOrderNote } from '../../types/dsh';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import { colors } from '../../../lib/tokens';


export const DshNotesScreen: React.FC = () => {
  const route = useRoute();
  const { orderId } = route.params as { orderId: string };
  const { notes, notesLoading, fetchNotes, createNote } = useDshStore();
  const [modalVisible, setModalVisible] = useState(false);
  const [noteText, setNoteText] = useState('');

  useEffect(() => {
    fetchNotes(orderId);
  }, [orderId, fetchNotes]);

  const handleCreateNote = async () => {
    if (!noteText.trim()) {
      Alert.alert('خطأ', 'الرجاء إدخال ملاحظة');
      return;
    }

    try {
      await createNote(orderId, noteText.trim());
      setNoteText('');
      setModalVisible(false);
      Alert.alert('نجح', 'تم إضافة الملاحظة بنجاح');
    } catch (error: any) {
      Alert.alert('خطأ', error.message || 'فشل إضافة الملاحظة');
    }
  };

  const formatDateTime = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleString('ar-YE', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const renderNoteItem = ({ item }: { item: DshOrderNote }) => (
    <View style={styles.noteCard}>
      <Text style={styles.noteText}>{item.note}</Text>
      <Text style={styles.noteDate}>{formatDateTime(item.createdAt)}</Text>
    </View>
  );

  if (notesLoading && notes.length === 0) {
    return <LoadingSpinner message="جاري تحميل الملاحظات..." />;
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={notes}
        renderItem={renderNoteItem}
        keyExtractor={item => item.id}
        contentContainerStyle={
          notes.length === 0 ? styles.emptyContainer : styles.listContainer
        }
        ListEmptyComponent={
          <EmptyState title="لا توجد ملاحظات" message="أضف ملاحظة للطلب" />
        }
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => setModalVisible(true)}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>إضافة ملاحظة</Text>
            <TextInput
              style={styles.noteInput}
              placeholder="اكتب ملاحظتك هنا..."
              placeholderTextColor={colors.neutral.muted}
              value={noteText}
              onChangeText={setNoteText}
              multiline
              numberOfLines={6}
              textAlign="right"
              textAlignVertical="top"
            />
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => {
                  setModalVisible(false);
                  setNoteText('');
                }}>
                <Text style={styles.cancelButtonText}>إلغاء</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.saveButton]}
                onPress={handleCreateNote}>
                <Text style={styles.saveButtonText}>حفظ</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  emptyContainer: {
    flex: 1,
  },
  noteCard: {
    backgroundColor: '#fff',
    padding: padding: spacing[4],
    borderRadius: 8,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  noteText: {
    ...typography.textVariants.bodyMd,
    color: '#000',
    marginBottom: spacing[2],
    textAlign: 'right',
    lineHeight: 20,
  },
  noteDate: {
    ...typography.textVariants.caption,
    color: colors.neutral.muted,
    textAlign: 'right',
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary.main,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  fabText: {
    ...typography.textVariants.headingMd,
    color: '#fff',
    fontWeight: 'bold',
  },
  modalOverlay: {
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
  modalTitle: {
    ...typography.textVariants.subheadingLg,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: spacing[4],
    textAlign: 'right',
  },
  noteInput: {
    borderWidth: 1,
    borderColor: colors.neutral.border,
    borderRadius: 8,
    padding: padding: spacing[4],
    ...typography.textVariants.bodyMd,
    minHeight: 120,
    marginBottom: spacing[4],
    textAlign: 'right',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  modalButton: {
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
  saveButton: {
    backgroundColor: colors.primary.main,
  },
  saveButtonText: {
    color: '#fff',
    ...typography.textVariants.bodyLg,
    fontWeight: '600',
  },
});












