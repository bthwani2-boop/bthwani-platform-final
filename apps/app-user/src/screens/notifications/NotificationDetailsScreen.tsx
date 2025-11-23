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
    padding: 16,
    marginBottom: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 8,
    textAlign: 'right',
  },
  time: {
    fontSize: 12,
    color: colors.neutral.muted,
    textAlign: 'right',
  },
  message: {
    fontSize: 16,
    color: colors.neutral.textSubtle,
    lineHeight: 24,
    textAlign: 'right',
  },
  actions: {
    padding: 16,
    paddingBottom: 32,
  },
  actionButton: {
    backgroundColor: colors.primary.main,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});












