import React, { useEffect, useRef, createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { View, Text, StyleSheet, Animated, TouchableOpacity, Dimensions } from 'react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

type ToastType = 'success' | 'error' | 'warning' | 'info';

interface ToastConfig {
  /** نوع الـ Toast */
  type: ToastType;
  /** الرسالة */
  message: string;
  /** العنوان (اختياري) */
  title?: string;
  /** مدة العرض (مللي ثانية) */
  duration?: number;
  /** زر إجراء */
  action?: {
    label: string;
    onPress: () => void;
  };
}

interface ToastContextValue {
  show: (config: ToastConfig) => void;
  success: (message: string, title?: string) => void;
  error: (message: string, title?: string) => void;
  warning: (message: string, title?: string) => void;
  info: (message: string, title?: string) => void;
  hide: () => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

/**
 * useToast Hook
 */
export const useToast = (): ToastContextValue => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};

/**
 * ToastProvider
 */
export const ToastProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [toast, setToast] = useState<ToastConfig | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const translateY = useRef(new Animated.Value(-100)).current;
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const hide = useCallback(() => {
    Animated.timing(translateY, {
      toValue: -100,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      setIsVisible(false);
      setToast(null);
    });
  }, [translateY]);

  const show = useCallback((config: ToastConfig) => {
    // إلغاء أي timeout سابق
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    setToast(config);
    setIsVisible(true);

    // إظهار الـ Toast
    Animated.spring(translateY, {
      toValue: 0,
      useNativeDriver: true,
      tension: 50,
      friction: 8,
    }).start();

    // إخفاء تلقائي
    const duration = config.duration || 3000;
    timeoutRef.current = setTimeout(hide, duration);
  }, [translateY, hide]);

  const success = useCallback((message: string, title?: string) => {
    show({ type: 'success', message, title });
  }, [show]);

  const error = useCallback((message: string, title?: string) => {
    show({ type: 'error', message, title, duration: 4000 });
  }, [show]);

  const warning = useCallback((message: string, title?: string) => {
    show({ type: 'warning', message, title });
  }, [show]);

  const info = useCallback((message: string, title?: string) => {
    show({ type: 'info', message, title });
  }, [show]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return (
    <ToastContext.Provider value={{ show, success, error, warning, info, hide }}>
      {children}
      {isVisible && toast && (
        <ToastComponent
          config={toast}
          translateY={translateY}
          onDismiss={hide}
        />
      )}
    </ToastContext.Provider>
  );
};

/**
 * Toast Component
 */
const ToastComponent: React.FC<{
  config: ToastConfig;
  translateY: Animated.Value;
  onDismiss: () => void;
}> = ({ config, translateY, onDismiss }) => {
  const getTypeStyles = () => {
    switch (config.type) {
      case 'success':
        return {
          backgroundColor: '#10B981',
          icon: '✓',
        };
      case 'error':
        return {
          backgroundColor: '#EF4444',
          icon: '✕',
        };
      case 'warning':
        return {
          backgroundColor: '#F59E0B',
          icon: '⚠',
        };
      case 'info':
      default:
        return {
          backgroundColor: '#3B82F6',
          icon: 'ℹ',
        };
    }
  };

  const typeStyles = getTypeStyles();

  return (
    <Animated.View
      style={[
        styles.container,
        { transform: [{ translateY }] },
      ]}>
      <View style={[styles.toast, { backgroundColor: typeStyles.backgroundColor }]}>
        <View style={styles.iconContainer}>
          <Text style={styles.icon}>{typeStyles.icon}</Text>
        </View>
        <View style={styles.content}>
          {config.title && (
            <Text style={styles.title}>{config.title}</Text>
          )}
          <Text style={styles.message} numberOfLines={2}>
            {config.message}
          </Text>
        </View>
        {config.action && (
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => {
              config.action?.onPress();
              onDismiss();
            }}>
            <Text style={styles.actionText}>{config.action.label}</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity style={styles.closeButton} onPress={onDismiss}>
          <Text style={styles.closeIcon}>×</Text>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 50,
    left: 16,
    right: 16,
    zIndex: 9999,
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  iconContainer: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
  },
  icon: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  content: {
    flex: 1,
  },
  title: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 2,
  },
  message: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 13,
    lineHeight: 18,
  },
  actionButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginLeft: 8,
  },
  actionText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  closeButton: {
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 4,
  },
  closeIcon: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 20,
    fontWeight: '300',
  },
});

export default Toast;

