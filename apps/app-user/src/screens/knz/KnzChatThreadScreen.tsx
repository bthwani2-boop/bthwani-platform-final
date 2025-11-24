import React, { useEffect, useState, useRef } from 'react';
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
import { useKnzStore } from '../../store/knzStore';
import { KnzMessage } from '../../types/knz';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import { colors } from '../../../lib/tokens';


export const KnzChatThreadScreen: React.FC = () => {
  const route = useRoute();
  const { threadId } = route.params as { threadId: string };
  const {
    messages,
    currentThread,
    messagesLoading,
    fetchThreadMessages,
    sendMessage,
    markThreadAsRead,
  } = useKnzStore();
  const [messageText, setMessageText] = useState('');
  const [sending, setSending] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    fetchThreadMessages(threadId);
    markThreadAsRead(threadId);

    // Auto-refresh messages every 5 seconds
    const interval = setInterval(() => {
      fetchThreadMessages(threadId);
    }, 5000);

    return () => clearInterval(interval);
  }, [threadId, fetchThreadMessages, markThreadAsRead]);

  const handleSend = async () => {
    if (!messageText.trim() || sending) {
      return;
    }

    const text = messageText.trim();
    setMessageText('');
    setSending(true);

    try {
      await sendMessage(threadId, { message: text });
      // Scroll to bottom
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    } catch (error: any) {
      // Restore message text on error
      setMessageText(text);
      console.error('Send message error:', error);
    } finally {
      setSending(false);
    }
  };

  const formatTime = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('ar-YE', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const renderMessage = ({ item }: { item: KnzMessage }) => {
    const isMe = item.senderType === 'buyer'; // TODO: Get current user ID
    return (
      <View
        style={[
          styles.messageContainer,
          isMe ? styles.messageContainerMe : styles.messageContainerOther,
        ]}>
        <View
          style={[
            styles.messageBubble,
            isMe ? styles.messageBubbleMe : styles.messageBubbleOther,
          ]}>
          <Text
            style={[
              styles.messageText,
              isMe ? styles.messageTextMe : styles.messageTextOther,
            ]}>
            {item.message}
          </Text>
          <Text
            style={[
              styles.messageTime,
              isMe ? styles.messageTimeMe : styles.messageTimeOther,
            ]}>
            {formatTime(item.timestamp)}
          </Text>
        </View>
      </View>
    );
  };

  if (messagesLoading && messages.length === 0) {
    return <LoadingSpinner message="جاري تحميل الرسائل..." />;
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}>
      {messages.length === 0 ? (
        <EmptyState
          title="لا توجد رسائل"
          message="ابدأ المحادثة بإرسال رسالة"
        />
      ) : (
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessage}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.messagesList}
          inverted={false}
        />
      )}

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="اكتب رسالة..."
          placeholderTextColor={colors.neutral.muted}
          value={messageText}
          onChangeText={setMessageText}
          multiline
          textAlign="right"
          textAlignVertical="top"
        />
        <TouchableOpacity
          style={[
            styles.sendButton,
            (!messageText.trim() || sending) && styles.sendButtonDisabled,
          ]}
          onPress={handleSend}
          disabled={!messageText.trim() || sending}>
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
    marginBottom: 12,
  },
  messageContainerMe: {
    alignItems: 'flex-end',
  },
  messageContainerOther: {
    alignItems: 'flex-start',
  },
  messageBubble: {
    maxWidth: '75%',
    padding: padding: spacing[3],
    borderRadius: 16,
  },
  messageBubbleMe: {
    backgroundColor: colors.primary.main,
    borderBottomRightRadius: 4,
  },
  messageBubbleOther: {
    backgroundColor: '#fff',
    borderBottomLeftRadius: 4,
  },
  messageText: {
    ...typography.textVariants.bodyMd,
    lineHeight: 20,
  },
  messageTextMe: {
    color: '#fff',
  },
  messageTextOther: {
    color: '#000',
  },
  messageTime: {
    ...typography.textVariants.micro,
    marginTop: 4,
  },
  messageTimeMe: {
    color: 'rgba(255, 255, 255, 0.7)',
  },
  messageTimeOther: {
    color: colors.neutral.textSubtle,
  },
  inputContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    padding: padding: spacing[3],
    borderTopWidth: 1,
    borderTopColor: colors.neutral.surface,
    gap: 12,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.neutral.border,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    maxHeight: 100,
    ...typography.textVariants.bodyMd,
  },
  sendButton: {
    backgroundColor: colors.primary.main,
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    justifyContent: 'center',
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












