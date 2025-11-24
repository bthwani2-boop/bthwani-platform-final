import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRoute } from '@react-navigation/native';
import { useDshStore } from '../../store/dshStore';
import { DshChatMessage } from '../../types/dsh';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { useAuthStore } from '../../store/authStore';
import { colors } from '../../../lib/tokens';


export const DshChatScreen: React.FC = () => {
  const route = useRoute();
  const { orderId } = route.params as { orderId: string };
  const { user } = useAuthStore();
  const {
    chatMessages,
    chatLoading,
    fetchChatMessages,
    sendChatMessage,
    markChatAsRead,
  } = useDshStore();
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchChatMessages(orderId);
    markChatAsRead(orderId);

    // Poll for new messages every 5 seconds
    const interval = setInterval(() => {
      fetchChatMessages(orderId);
    }, 5000);

    return () => clearInterval(interval);
  }, [orderId, fetchChatMessages, markChatAsRead]);

  const handleSend = async () => {
    if (!message.trim()) {
      return;
    }

    try {
      await sendChatMessage(orderId, message.trim());
      setMessage('');
    } catch (error: any) {
      console.error('Send message error:', error);
    }
  };

  const renderMessage = ({ item }: { item: DshChatMessage }) => {
    const isUser = item.senderType === 'user';
    const isCurrentUser = item.senderId === user?.id;

    return (
      <View
        style={[
          styles.messageContainer,
          isCurrentUser ? styles.userMessage : styles.otherMessage,
        ]}>
        {!isCurrentUser && item.senderName && (
          <Text style={styles.senderName}>{item.senderName}</Text>
        )}
        <Text style={styles.messageText}>{item.message}</Text>
        <Text style={styles.messageTime}>
          {new Date(item.timestamp).toLocaleTimeString('ar-YE', {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </Text>
      </View>
    );
  };

  if (chatLoading && chatMessages.length === 0) {
    return <LoadingSpinner />;
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={90}>
      <FlatList
        data={chatMessages}
        renderItem={renderMessage}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.messagesList}
        inverted={false}
      />
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="اكتب رسالة..."
          placeholderTextColor={colors.neutral.muted}
          value={message}
          onChangeText={setMessage}
          multiline
          textAlign="right"
        />
        <TouchableOpacity
          style={[
            styles.sendButton,
            !message.trim() && styles.sendButtonDisabled,
          ]}
          onPress={handleSend}
          disabled={!message.trim()}>
          <Text style={styles.sendButtonText}>إرسال</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.neutral.background,
  },
  messagesList: {
    padding: padding: spacing[4],
  },
  messageContainer: {
    padding: padding: spacing[3],
    borderRadius: 12,
    marginBottom: spacing[2],
    maxWidth: '80%',
  },
  userMessage: {
    backgroundColor: colors.primary.main,
    alignSelf: 'flex-end',
  },
  otherMessage: {
    backgroundColor: '#fff',
    alignSelf: 'flex-start',
  },
  senderName: {
    ...typography.textVariants.caption,
    color: colors.neutral.textSubtle,
    marginBottom: 4,
    fontWeight: '600',
  },
  messageText: {
    ...typography.textVariants.bodyMd,
    color: '#000',
    marginBottom: 4,
    textAlign: 'right',
  },
  messageTime: {
    ...typography.textVariants.micro,
    color: colors.neutral.muted,
    textAlign: 'right',
  },
  inputContainer: {
    flexDirection: 'row',
    padding: padding: spacing[3],
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: colors.neutral.surface,
    alignItems: 'flex-end',
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.neutral.border,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginRight: 8,
    maxHeight: 100,
    textAlign: 'right',
  },
  sendButton: {
    backgroundColor: colors.primary.main,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
  sendButtonText: {
    color: '#fff',
    ...typography.textVariants.bodyMd,
    fontWeight: '600',
  },
});












