import React, { useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useRoute } from '@react-navigation/native';
import { useDshStore } from '../../store/dshStore';
import { DshTimelineEvent } from '../../types/dsh';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { ErrorView } from '../../components/common/ErrorView';
import { EmptyState } from '../../components/common/EmptyState';
import { colors } from '../../../lib/tokens';


export const DshTimelineScreen: React.FC = () => {
  const route = useRoute();
  const { orderId } = route.params as { orderId: string };
  const { timeline, timelineLoading, fetchTimeline } = useDshStore();

  useEffect(() => {
    fetchTimeline(orderId);
  }, [orderId, fetchTimeline]);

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

  const getEventIcon = (type: string): string => {
    const icons: Record<string, string> = {
      status_change: '📋',
      note: '📝',
      chat: '💬',
      payment: '💳',
      location_update: '📍',
    };
    return icons[type] || '•';
  };

  const getEventColor = (type: string): string => {
    const colors: Record<string, string> = {
      status_change: colors.primary.main,
      note: colors.semantic.warning,
      chat: colors.semantic.success,
      payment: colors.accent.purple,
      location_update: colors.semantic.error,
    };
    return colors[type] || colors.neutral.textSubtle;
  };

  const renderTimelineItem = ({
    item,
    index,
  }: {
    item: DshTimelineEvent;
    index: number;
  }) => {
    const isLast = index === timeline.length - 1;

    return (
      <View style={styles.timelineItem}>
        <View style={styles.timelineLine}>
          {!isLast && <View style={styles.timelineLineVertical} />}
          <View
            style={[
              styles.timelineDot,
              { backgroundColor: getEventColor(item.type) },
            ]}>
            <Text style={styles.timelineIcon}>{getEventIcon(item.type)}</Text>
          </View>
        </View>
        <View style={styles.timelineContent}>
          <View style={styles.eventHeader}>
            <Text style={styles.eventType}>{item.message}</Text>
          </View>
          {item.actor && (
            <Text style={styles.eventActor}>
              {item.actor.name || item.actor.type}
            </Text>
          )}
          <Text style={styles.eventTime}>{formatDateTime(item.timestamp)}</Text>
          {item.status && (
            <View style={styles.statusBadge}>
              <Text style={styles.statusText}>{item.status}</Text>
            </View>
          )}
        </View>
      </View>
    );
  };

  if (timelineLoading && timeline.length === 0) {
    return <LoadingSpinner message="جاري تحميل الخط الزمني..." />;
  }

  if (timeline.length === 0) {
    return (
      <EmptyState title="لا توجد أحداث" message="لم يتم تسجيل أي أحداث بعد" />
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={timeline}
        renderItem={renderTimelineItem}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.timelineContainer}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.neutral.background,
  },
  timelineContainer: {
    padding: padding: spacing[4],
  },
  timelineItem: {
    flexDirection: 'row',
    marginBottom: spacing[6],
  },
  timelineLine: {
    width: 40,
    alignItems: 'center',
    marginRight: 16,
  },
  timelineLineVertical: {
    width: 2,
    flex: 1,
    backgroundColor: colors.neutral.border,
    marginBottom: spacing[2],
  },
  timelineDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  timelineIcon: {
    ...typography.textVariants.bodyLg,
  },
  timelineContent: {
    flex: 1,
    backgroundColor: '#fff',
    padding: padding: spacing[4],
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  eventHeader: {
    marginBottom: spacing[2],
  },
  eventType: {
    ...typography.textVariants.bodyMd,
    fontWeight: '600',
    color: '#000',
    textAlign: 'right',
    lineHeight: 20,
  },
  eventActor: {
    ...typography.textVariants.caption,
    color: colors.neutral.textSubtle,
    marginBottom: 4,
    textAlign: 'right',
  },
  eventTime: {
    ...typography.textVariants.caption,
    color: colors.neutral.muted,
    textAlign: 'right',
    marginBottom: spacing[2],
  },
  statusBadge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.primary.surface,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  statusText: {
    ...typography.textVariants.micro,
    color: colors.primary.main,
    fontWeight: '600',
  },
});












