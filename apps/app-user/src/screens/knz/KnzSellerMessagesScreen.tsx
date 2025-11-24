import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Image,
  RefreshControl,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { KnzStackParamList } from '../../types';
import { useKnzStore } from '../../store/knzStore';
import { KnzMessageThread } from '../../types/knz';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import { colors } from '../../../lib/tokens';


type NavigationProp = NativeStackNavigationProp<
  KnzStackParamList,
  'KnzSellerMessages'
>;

export const KnzSellerMessagesScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const { messageThreads, messagesLoading, fetchSellerMessageThreads } =
    useKnzStore();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchSellerMessageThreads();
  }, [fetchSellerMessageThreads]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchSellerMessageThreads();
    setRefreshing(false);
  };

  const handleThreadPress = (thread: KnzMessageThread) => {
    navigation.navigate('KnzChatThread', { threadId: thread.id });
  };

  const formatTime = (dateString?: string): string => {
    if (!dateString) {
      return '';
    }
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) {
      return 'الآن';
    }
    if (minutes < 60) {
      return `${minutes} د`;
    }
    const hours = Math.floor(minutes / 60);
    if (hours < 24) {
      return `${hours} س`;
    }
    return date.toLocaleDateString('ar-YE');
  };

  const renderThreadItem = ({ item }: { item: KnzMessageThread }) => (
    <TouchableOpacity
      style={styles.threadCard}
      onPress={() => handleThreadPress(item)}>
      {item.listingImage ? (
        <Image
          source={{ uri: item.listingImage }}
          style={styles.threadImage}
          resizeMode="cover"
        />
      ) : (
        <View style={styles.threadImagePlaceholder}>
          <Text style={styles.threadImageText}>
            {item.otherUserNameAr.charAt(0)}
          </Text>
        </View>
      )}
      <View style={styles.threadInfo}>
        <View style={styles.threadHeader}>
          <Text style={styles.threadName} numberOfLines={1}>
            {item.otherUserNameAr}
          </Text>
          {item.lastMessageTime && (
            <Text style={styles.threadTime}>
              {formatTime(item.lastMessageTime)}
            </Text>
          )}
        </View>
        {item.listingTitleAr && (
          <Text style={styles.threadListing} numberOfLines={1}>
            {item.listingTitleAr}
          </Text>
        )}
        {item.lastMessage && (
          <Text style={styles.threadLastMessage} numberOfLines={2}>
            {item.lastMessage}
          </Text>
        )}
      </View>
      {item.unreadCount > 0 && (
        <View style={styles.unreadBadge}>
          <Text style={styles.unreadText}>{item.unreadCount}</Text>
        </View>
      )}
    </TouchableOpacity>
  );

  if (messagesLoading && messageThreads.length === 0) {
    return <LoadingSpinner message="جاري تحميل الرسائل..." />;
  }

  if (messageThreads.length === 0) {
    return (
      <View style={styles.container}>
        <EmptyState
          title="لا توجد رسائل بيع"
          message="لم تتلق أي رسائل من المشترين بعد"
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={messageThreads}
        renderItem={renderThreadItem}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      />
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
  threadCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: padding: spacing[4],
    marginBottom: 12,
    flexDirection: 'row',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  threadImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginLeft: 12,
  },
  threadImagePlaceholder: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.primary.main,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
  },
  threadImageText: {
    ...typography.textVariants.headingMd,
    fontWeight: 'bold',
    color: '#fff',
  },
  threadInfo: {
    flex: 1,
  },
  threadHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  threadName: {
    ...typography.textVariants.bodyLg,
    fontWeight: '600',
    color: '#000',
    flex: 1,
    textAlign: 'right',
  },
  threadTime: {
    ...typography.textVariants.caption,
    color: colors.neutral.textSubtle,
    marginLeft: 8,
  },
  threadListing: {
    ...typography.textVariants.caption,
    color: colors.neutral.textSubtle,
    marginBottom: 4,
    textAlign: 'right',
  },
  threadLastMessage: {
    ...typography.textVariants.bodyMd,
    color: colors.neutral.textSubtle,
    textAlign: 'right',
  },
  unreadBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.primary.main,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  unreadText: {
    ...typography.textVariants.caption,
    fontWeight: 'bold',
    color: '#fff',
  },
});












