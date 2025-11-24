import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { colors } from '../../../lib/tokens';


export const NotificationDetailsScreen: React.FC = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { notificationId } = route.params as { notificationId: string };
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState<any>(null);

  useEffect(() => {
    // TODO: Fetch notification details from API
    setTimeout(() => {
      setNotification({
        id: notificationId,
        titleAr: 'إشعار تجريبي',
        messageAr: 'هذا إشعار تجريبي للاختبار',
        type: 'system',
        createdAt: new Date().toISOString(),
      });
      setLoading(false);
    }, 1000);
  }, [notificationId]);

  if (loading) {
    return <LoadingSpinner message="جاري التحميل..." />;
  }

  if (!notification) {
    return null;
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.title}>{notification.titleAr}</Text>
        <Text style={styles.time}>
          {new Date(notification.createdAt).toLocaleString('ar-YE')}
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.message}>{notification.messageAr}</Text>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => navigation.goBack()}>
          <Text style={styles.actionButtonText}>رجوع</Text>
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
  title: {
    ...typography.textVariants.subheadingLg,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: spacing[2],
    textAlign: 'right',
  },
  time: {
    ...typography.textVariants.caption,
    color: colors.neutral.muted,
    textAlign: 'right',
  },
  message: {
    ...typography.textVariants.bodyLg,
    color: colors.neutral.textSubtle,
    lineHeight: 24,
    textAlign: 'right',
  },
  actions: {
    padding: padding: spacing[4],
    paddingBottom: 32,
  },
  actionButton: {
    backgroundColor: colors.primary.main,
    padding: padding: spacing[4],
    borderRadius: 8,
    alignItems: 'center',
  },
  actionButtonText: {
    color: '#fff',
    ...typography.textVariants.bodyLg,
    fontWeight: '600',
  },
});












