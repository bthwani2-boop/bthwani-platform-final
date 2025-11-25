import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, TouchableOpacity } from 'react-native';
import { useNetworkStatus } from '../../hooks/useNetworkStatus';

interface OfflineBannerProps {
  /** إظهار زر إعادة المحاولة */
  showRetry?: boolean;
  /** callback عند الضغط على إعادة المحاولة */
  onRetry?: () => void;
}

/**
 * OfflineBanner - بانر عدم الاتصال
 * يظهر تلقائياً عند انقطاع الاتصال
 */
export const OfflineBanner: React.FC<OfflineBannerProps> = ({
  showRetry = true,
  onRetry,
}) => {
  const { isConnected, isLoading } = useNetworkStatus();
  const slideAnim = useRef(new Animated.Value(-60)).current;
  const wasOffline = useRef(false);

  useEffect(() => {
    if (isLoading) return;

    if (!isConnected) {
      wasOffline.current = true;
      // إظهار البانر
      Animated.spring(slideAnim, {
        toValue: 0,
        useNativeDriver: true,
        tension: 50,
        friction: 8,
      }).start();
    } else if (wasOffline.current) {
      // إخفاء البانر بعد إعادة الاتصال
      setTimeout(() => {
        Animated.timing(slideAnim, {
          toValue: -60,
          duration: 300,
          useNativeDriver: true,
        }).start(() => {
          wasOffline.current = false;
        });
      }, 2000); // عرض رسالة "تم الاتصال" لمدة ثانيتين
    }
  }, [isConnected, isLoading]);

  if (isLoading) return null;

  const isReconnected = isConnected && wasOffline.current;

  return (
    <Animated.View
      style={[
        styles.container,
        {
          transform: [{ translateY: slideAnim }],
          backgroundColor: isReconnected ? '#10B981' : '#EF4444',
        },
      ]}>
      <View style={styles.content}>
        <Text style={styles.icon}>{isReconnected ? '✓' : '⚠️'}</Text>
        <Text style={styles.text}>
          {isReconnected ? 'تم استعادة الاتصال' : 'لا يوجد اتصال بالإنترنت'}
        </Text>
      </View>
      {showRetry && !isConnected && onRetry && (
        <TouchableOpacity style={styles.retryButton} onPress={onRetry}>
          <Text style={styles.retryText}>إعادة المحاولة</Text>
        </TouchableOpacity>
      )}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingTop: 50, // للـ safe area
    paddingBottom: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 9999,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    fontSize: 16,
    marginLeft: 8,
  },
  text: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  retryButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  retryText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
});

export default OfflineBanner;

