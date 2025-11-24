import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { useKnzStore } from '../../store/knzStore';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import { colors } from '../../../lib/tokens';


export const KnzSellerPerformanceScreen: React.FC = () => {
  const { getSellerPerformance } = useKnzStore();
  const [performance, setPerformance] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchPerformance();
  }, []);

  const fetchPerformance = async () => {
    try {
      setLoading(true);
      const data = await getSellerPerformance();
      setPerformance(data);
    } catch (error: any) {
      console.error('Performance error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchPerformance();
    setRefreshing(false);
  };

  if (loading) {
    return <LoadingSpinner message="جاري تحميل الأداء..." />;
  }

  if (!performance || Object.keys(performance).length === 0) {
    return (
      <View style={styles.container}>
        <EmptyState
          title="لا توجد بيانات"
          message="لا توجد بيانات أداء متاحة حالياً"
        />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
      }>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>إحصائيات الأداء</Text>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>إجمالي القوائم</Text>
          <Text style={styles.statValue}>{performance.totalListings || 0}</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>القوائم النشطة</Text>
          <Text style={styles.statValue}>
            {performance.activeListings || 0}
          </Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>إجمالي الطلبات</Text>
          <Text style={styles.statValue}>{performance.totalOrders || 0}</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>الطلبات المكتملة</Text>
          <Text style={styles.statValue}>
            {performance.completedOrders || 0}
          </Text>
        </View>
        {performance.rating && (
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>التقييم</Text>
            <Text style={styles.statValue}>
              ⭐ {performance.rating.toFixed(1)}
            </Text>
          </View>
        )}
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
    padding: padding: spacing[4],
  },
  sectionTitle: {
    ...typography.textVariants.subheadingLg,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: spacing[4],
    textAlign: 'right',
  },
  statCard: {
    backgroundColor: '#fff',
    padding: padding: spacing[4],
    borderRadius: 12,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statLabel: {
    ...typography.textVariants.bodyMd,
    color: colors.neutral.textSubtle,
    textAlign: 'right',
  },
  statValue: {
    ...typography.textVariants.subheadingMd,
    fontWeight: 'bold',
    color: colors.primary.main,
  },
});












