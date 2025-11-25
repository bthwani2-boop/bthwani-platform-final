import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, ViewStyle } from 'react-native';

interface SkeletonProps {
  /** عرض الـ skeleton */
  width?: number | string;
  /** ارتفاع الـ skeleton */
  height?: number | string;
  /** نصف قطر الحواف */
  borderRadius?: number;
  /** شكل دائري */
  circle?: boolean;
  /** أنماط إضافية */
  style?: ViewStyle;
}

/**
 * Skeleton - مكون التحميل
 * يعرض placeholder متحرك أثناء تحميل البيانات
 */
export const Skeleton: React.FC<SkeletonProps> = ({
  width = '100%',
  height = 20,
  borderRadius = 8,
  circle = false,
  style,
}) => {
  const animatedValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(animatedValue, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    );
    animation.start();

    return () => animation.stop();
  }, []);

  const opacity = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.7],
  });

  const size = circle ? (typeof height === 'number' ? height : 40) : undefined;

  return (
    <Animated.View
      style={[
        styles.skeleton,
        {
          width: circle ? size : width,
          height: circle ? size : height,
          borderRadius: circle ? (size || 40) / 2 : borderRadius,
          opacity,
        },
        style,
      ]}
    />
  );
};

/**
 * SkeletonText - نص skeleton
 */
export const SkeletonText: React.FC<{
  lines?: number;
  lineHeight?: number;
  spacing?: number;
  lastLineWidth?: string;
}> = ({ lines = 3, lineHeight = 16, spacing = 8, lastLineWidth = '60%' }) => {
  return (
    <View style={{ gap: spacing }}>
      {Array.from({ length: lines }).map((_, index) => (
        <Skeleton
          key={index}
          height={lineHeight}
          width={index === lines - 1 ? lastLineWidth : '100%'}
          borderRadius={4}
        />
      ))}
    </View>
  );
};

/**
 * SkeletonCard - كارد skeleton
 */
export const SkeletonCard: React.FC<{
  hasImage?: boolean;
  imageHeight?: number;
}> = ({ hasImage = true, imageHeight = 120 }) => {
  return (
    <View style={styles.card}>
      {hasImage && (
        <Skeleton height={imageHeight} borderRadius={12} style={styles.cardImage} />
      )}
      <View style={styles.cardContent}>
        <Skeleton height={18} width="70%" borderRadius={4} />
        <View style={{ height: 8 }} />
        <Skeleton height={14} width="90%" borderRadius={4} />
        <View style={{ height: 4 }} />
        <Skeleton height={14} width="50%" borderRadius={4} />
      </View>
    </View>
  );
};

/**
 * SkeletonListItem - عنصر قائمة skeleton
 */
export const SkeletonListItem: React.FC<{
  hasAvatar?: boolean;
  avatarSize?: number;
}> = ({ hasAvatar = true, avatarSize = 48 }) => {
  return (
    <View style={styles.listItem}>
      {hasAvatar && (
        <Skeleton circle height={avatarSize} style={styles.avatar} />
      )}
      <View style={styles.listItemContent}>
        <Skeleton height={16} width="60%" borderRadius={4} />
        <View style={{ height: 6 }} />
        <Skeleton height={12} width="80%" borderRadius={4} />
      </View>
    </View>
  );
};

/**
 * SkeletonStoreCard - كارد متجر skeleton
 */
export const SkeletonStoreCard: React.FC = () => {
  return (
    <View style={styles.storeCard}>
      <Skeleton height={100} borderRadius={12} />
      <View style={styles.storeCardContent}>
        <View style={styles.storeCardHeader}>
          <Skeleton height={16} width="60%" borderRadius={4} />
          <Skeleton height={20} width={50} borderRadius={10} />
        </View>
        <View style={{ height: 8 }} />
        <View style={styles.storeCardMeta}>
          <Skeleton height={12} width={60} borderRadius={4} />
          <Skeleton height={12} width={40} borderRadius={4} />
          <Skeleton height={12} width={80} borderRadius={4} />
        </View>
      </View>
    </View>
  );
};

/**
 * SkeletonOrderCard - كارد طلب skeleton
 */
export const SkeletonOrderCard: React.FC = () => {
  return (
    <View style={styles.orderCard}>
      <View style={styles.orderCardHeader}>
        <Skeleton height={24} width={80} borderRadius={12} />
        <Skeleton height={14} width={100} borderRadius={4} />
      </View>
      <View style={{ height: 12 }} />
      <View style={styles.orderCardBody}>
        <Skeleton circle height={48} />
        <View style={styles.orderCardInfo}>
          <Skeleton height={16} width="70%" borderRadius={4} />
          <View style={{ height: 6 }} />
          <Skeleton height={12} width="50%" borderRadius={4} />
        </View>
      </View>
      <View style={{ height: 12 }} />
      <Skeleton height={8} borderRadius={4} />
      <View style={{ height: 12 }} />
      <Skeleton height={44} borderRadius={12} />
    </View>
  );
};

/**
 * SkeletonHomeScreen - شاشة رئيسية skeleton
 */
export const SkeletonHomeScreen: React.FC = () => {
  return (
    <View style={styles.homeScreen}>
      {/* Header */}
      <View style={styles.homeHeader}>
        <Skeleton height={36} width={120} borderRadius={18} />
        <Skeleton circle height={40} />
      </View>
      
      {/* Search */}
      <Skeleton height={48} borderRadius={12} style={styles.homeSearch} />
      
      {/* Quick Actions */}
      <View style={styles.homeSection}>
        <Skeleton height={20} width={100} borderRadius={4} />
        <View style={{ height: 12 }} />
        <View style={styles.quickActionsGrid}>
          {[1, 2, 3, 4].map((i) => (
            <View key={i} style={styles.quickActionItem}>
              <Skeleton height={56} width={56} borderRadius={16} />
              <View style={{ height: 8 }} />
              <Skeleton height={12} width={60} borderRadius={4} />
            </View>
          ))}
        </View>
      </View>
      
      {/* Stores Carousel */}
      <View style={styles.homeSection}>
        <Skeleton height={20} width={120} borderRadius={4} />
        <View style={{ height: 12 }} />
        <View style={styles.storesCarousel}>
          {[1, 2, 3].map((i) => (
            <SkeletonStoreCard key={i} />
          ))}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  skeleton: {
    backgroundColor: '#E5E7EB',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 12,
  },
  cardImage: {
    marginBottom: 0,
  },
  cardContent: {
    padding: 12,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 8,
  },
  avatar: {
    marginLeft: 12,
  },
  listItemContent: {
    flex: 1,
  },
  storeCard: {
    width: 160,
    backgroundColor: '#fff',
    borderRadius: 16,
    overflow: 'hidden',
    marginHorizontal: 6,
  },
  storeCardContent: {
    padding: 12,
  },
  storeCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  storeCardMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  orderCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  orderCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  orderCardBody: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  orderCardInfo: {
    flex: 1,
    marginRight: 12,
  },
  homeScreen: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    padding: 16,
  },
  homeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  homeSearch: {
    marginBottom: 24,
  },
  homeSection: {
    marginBottom: 24,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  quickActionItem: {
    alignItems: 'center',
    width: '23%',
  },
  storesCarousel: {
    flexDirection: 'row',
  },
});

export default Skeleton;

