import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { dshService } from '../../services/dsh/dshService';
import { Order } from '../../types/dsh';
import { colors } from '../../../lib/tokens';


export const OrderDetailsScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<any>();
  const route = useRoute<{ params: { orderId: string } }>();
  const [loading, setLoading] = useState(true);
  const [order, setOrder] = useState<Order | null>(null);

  useEffect(() => {
    loadOrder();
  }, []);

  const loadOrder = async () => {
    try {
      setLoading(true);
      const data = await dshService.getOrderDetails(route.params.orderId);
      setOrder(data);
    } catch (error) {
      console.error('Error loading order:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async () => {
    try {
      await dshService.acceptOrder(route.params.orderId);
      loadOrder();
    } catch (error) {
      console.error('Error accepting order:', error);
    }
  };

  if (loading || !order) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary.main} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.label}>رقم الطلب</Text>
        <Text style={styles.value}>{order.orderNumber}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>الحالة</Text>
        <Text style={styles.value}>{order.status}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>المبلغ الإجمالي</Text>
        <Text style={styles.value}>
          {order.netAmount.toLocaleString()} {order.currency}
        </Text>
      </View>

      {order.status === 'pending' && (
        <View style={styles.actions}>
          <TouchableOpacity style={styles.acceptButton} onPress={handleAccept}>
            <Text style={styles.buttonText}>{t('orders.accept')}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.chatButton}
            onPress={() => navigation.navigate('OrderChat', { orderId: order.id })}
          >
            <Text style={styles.buttonText}>{t('orders.chat')}</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.neutral.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  section: {
    backgroundColor: '#fff',
    padding: padding: spacing[4],
    padding: padding: spacing[2],
    borderRadius: 8,
  },
  label: {
    ...typography.textVariants.bodyMd,
    color: colors.neutral.textSubtle,
    marginBottom: 4,
  },
  value: {
    ...typography.textVariants.subheadingMd,
    fontWeight: 'bold',
    color: '#000',
  },
  actions: {
    flexDirection: 'row',
    padding: padding: spacing[4],
    gap: 8,
  },
  acceptButton: {
    flex: 1,
    backgroundColor: colors.primary.main,
    padding: padding: spacing[4],
    borderRadius: 8,
    alignItems: 'center',
  },
  chatButton: {
    flex: 1,
    backgroundColor: colors.semantic.success,
    padding: padding: spacing[4],
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    ...typography.textVariants.bodyLg,
    fontWeight: 'bold',
  },
});










