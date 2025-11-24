import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Modal,
  Pressable,
  Dimensions,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';

interface FABAction {
  id: string;
  icon: string;
  label: string;
  labelAr: string;
  onPress: () => void;
  color?: string;
}

interface FABProps {
  /** الإجراء الرئيسي - يتم تنفيذه عند الضغط المباشر */
  primaryAction?: FABAction;
  /** إجراءات إضافية - تظهر عند الضغط المطول أو التوسيع */
  secondaryActions?: FABAction[];
  /** إخفاء الـ FAB */
  hidden?: boolean;
  /** الموقع */
  position?: 'bottom-right' | 'bottom-left' | 'bottom-center';
}

/**
 * FAB - Floating Action Button
 * زر عائم للإجراءات السريعة
 * 
 * السلوك:
 * - نقرة واحدة = تنفيذ الإجراء الرئيسي
 * - نقرة مطولة = عرض القائمة الموسعة (إذا كانت هناك إجراءات ثانوية)
 */
export const FAB: React.FC<FABProps> = ({
  primaryAction,
  secondaryActions = [],
  hidden = false,
  position = 'bottom-left',
}) => {
  const { t } = useTranslation();
  const [isExpanded, setIsExpanded] = useState(false);
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isExpanded) {
      Animated.parallel([
        Animated.spring(rotateAnim, {
          toValue: 1,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.spring(rotateAnim, {
          toValue: 0,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 150,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [isExpanded]);

  if (hidden || !primaryAction) {
    return null;
  }

  const handlePress = () => {
    // تأثير الضغط
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.9,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();

    // تنفيذ الإجراء الرئيسي
    primaryAction.onPress();
  };

  const handleLongPress = () => {
    if (secondaryActions.length > 0) {
      setIsExpanded(true);
    }
  };

  const handleActionPress = (action: FABAction) => {
    setIsExpanded(false);
    setTimeout(() => action.onPress(), 200);
  };

  const getPositionStyle = () => {
    switch (position) {
      case 'bottom-right':
        return { right: 16, left: undefined };
      case 'bottom-center':
        return { left: (Dimensions.get('window').width - 56) / 2 };
      case 'bottom-left':
      default:
        return { left: 16, right: undefined };
    }
  };

  const rotate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '45deg'],
  });

  return (
    <>
      {/* Expanded Menu Modal */}
      <Modal
        visible={isExpanded}
        transparent
        animationType="none"
        onRequestClose={() => setIsExpanded(false)}>
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setIsExpanded(false)}>
          <Animated.View
            style={[
              styles.actionsContainer,
              getPositionStyle(),
              { opacity: fadeAnim },
            ]}>
            {secondaryActions.map((action, index) => (
              <Animated.View
                key={action.id}
                style={[
                  styles.actionItem,
                  {
                    transform: [
                      {
                        translateY: fadeAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [20 * (index + 1), 0],
                        }),
                      },
                    ],
                  },
                ]}>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => handleActionPress(action)}
                  activeOpacity={0.8}>
                  <Text style={styles.actionLabel}>{action.labelAr}</Text>
                  <View
                    style={[
                      styles.actionIcon,
                      { backgroundColor: action.color || '#0066CC' },
                    ]}>
                    <Text style={styles.actionIconText}>{action.icon}</Text>
                  </View>
                </TouchableOpacity>
              </Animated.View>
            ))}
          </Animated.View>
        </Pressable>
      </Modal>

      {/* Main FAB */}
      <Animated.View
        style={[
          styles.fabContainer,
          getPositionStyle(),
          { transform: [{ scale: scaleAnim }] },
        ]}>
        <TouchableOpacity
          style={[
            styles.fab,
            { backgroundColor: primaryAction.color || '#0066CC' },
          ]}
          onPress={handlePress}
          onLongPress={handleLongPress}
          delayLongPress={300}
          activeOpacity={0.9}>
          <Animated.Text
            style={[
              styles.fabIcon,
              secondaryActions.length > 0 && { transform: [{ rotate }] },
            ]}>
            {primaryAction.icon}
          </Animated.Text>
        </TouchableOpacity>

        {/* Hint Badge for secondary actions */}
        {secondaryActions.length > 0 && !isExpanded && (
          <View style={styles.hintBadge}>
            <Text style={styles.hintText}>+{secondaryActions.length}</Text>
          </View>
        )}
      </Animated.View>
    </>
  );
};

const styles = StyleSheet.create({
  fabContainer: {
    position: 'absolute',
    bottom: 90, // Above tab bar
    zIndex: 999,
  },
  fab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  fabIcon: {
    fontSize: 24,
    color: '#fff',
  },
  hintBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#EF4444',
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  hintText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#fff',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  actionsContainer: {
    position: 'absolute',
    bottom: 160, // Above FAB
  },
  actionItem: {
    marginBottom: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionLabel: {
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    marginLeft: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  actionIconText: {
    fontSize: 20,
  },
});

export default FAB;

