import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

interface EmptyStateAction {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary';
}

interface EmptyStateProps {
  /** العنوان الرئيسي */
  title: string;
  /** الرسالة التوضيحية */
  message?: string;
  /** الأيقونة (emoji أو component) */
  icon?: React.ReactNode | string;
  /** الإجراء الرئيسي (CTA) */
  action?: EmptyStateAction;
  /** إجراء ثانوي */
  secondaryAction?: EmptyStateAction;
  /** حجم العرض */
  size?: 'small' | 'medium' | 'large';
}

/**
 * EmptyState - عرض حالة فارغة مع CTA
 * يُستخدم عندما لا توجد بيانات لعرضها
 */
export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  message,
  icon,
  action,
  secondaryAction,
  size = 'medium',
}) => {
  const renderIcon = () => {
    if (!icon) return null;
    
    if (typeof icon === 'string') {
      return (
        <View style={[styles.iconContainer, styles[`iconContainer_${size}`]]}>
          <Text style={[styles.iconEmoji, styles[`iconEmoji_${size}`]]}>{icon}</Text>
        </View>
      );
    }
    
    return <View style={[styles.iconContainer, styles[`iconContainer_${size}`]]}>{icon}</View>;
  };

  return (
    <View style={[styles.container, styles[`container_${size}`]]}>
      {renderIcon()}
      
      <Text style={[styles.title, styles[`title_${size}`]]}>{title}</Text>
      
      {message && (
        <Text style={[styles.message, styles[`message_${size}`]]}>{message}</Text>
      )}

      {/* Actions */}
      {(action || secondaryAction) && (
        <View style={styles.actionsContainer}>
          {action && (
            <TouchableOpacity
              style={[
                styles.actionButton,
                action.variant === 'secondary' ? styles.actionButtonSecondary : styles.actionButtonPrimary,
              ]}
              onPress={action.onPress}
              activeOpacity={0.8}>
              <Text
                style={[
                  styles.actionButtonText,
                  action.variant === 'secondary' ? styles.actionButtonTextSecondary : styles.actionButtonTextPrimary,
                ]}>
                {action.label}
              </Text>
            </TouchableOpacity>
          )}
          
          {secondaryAction && (
            <TouchableOpacity
              style={[styles.actionButton, styles.actionButtonSecondary]}
              onPress={secondaryAction.onPress}
              activeOpacity={0.8}>
              <Text style={[styles.actionButtonText, styles.actionButtonTextSecondary]}>
                {secondaryAction.label}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  container_small: {
    padding: 16,
  },
  container_medium: {
    padding: 32,
  },
  container_large: {
    padding: 48,
  },
  iconContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 9999,
  },
  iconContainer_small: {
    width: 48,
    height: 48,
    marginBottom: 12,
  },
  iconContainer_medium: {
    width: 72,
    height: 72,
    marginBottom: 16,
  },
  iconContainer_large: {
    width: 96,
    height: 96,
    marginBottom: 24,
  },
  iconEmoji: {
    textAlign: 'center',
  },
  iconEmoji_small: {
    fontSize: 24,
  },
  iconEmoji_medium: {
    fontSize: 36,
  },
  iconEmoji_large: {
    fontSize: 48,
  },
  title: {
    fontWeight: '600',
    color: '#374151',
    textAlign: 'center',
  },
  title_small: {
    fontSize: 14,
    marginBottom: 4,
  },
  title_medium: {
    fontSize: 18,
    marginBottom: 8,
  },
  title_large: {
    fontSize: 22,
    marginBottom: 12,
  },
  message: {
    color: '#9CA3AF',
    textAlign: 'center',
    lineHeight: 22,
  },
  message_small: {
    fontSize: 12,
  },
  message_medium: {
    fontSize: 14,
    maxWidth: 280,
  },
  message_large: {
    fontSize: 16,
    maxWidth: 320,
  },
  actionsContainer: {
    marginTop: 24,
    alignItems: 'center',
    gap: 12,
  },
  actionButton: {
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
    minWidth: 160,
    alignItems: 'center',
  },
  actionButtonPrimary: {
    backgroundColor: '#0066CC',
  },
  actionButtonSecondary: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#D1D5DB',
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  actionButtonTextPrimary: {
    color: '#fff',
  },
  actionButtonTextSecondary: {
    color: '#374151',
  },
});












