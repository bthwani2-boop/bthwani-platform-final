import React, { useEffect } from 'react';
import {
  View,
  Text,
  Modal as RNModal,
  StyleSheet,
  TouchableOpacity,
  ViewStyle,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { tokens } from '../../lib/tokens';
import { Button } from './Button';
import { colors } from '../../../lib/tokens';


export interface ModalProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showCloseButton?: boolean;
  closeOnBackdropPress?: boolean;
  style?: ViewStyle;
  headerStyle?: ViewStyle;
  contentStyle?: ViewStyle;
  footer?: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({
  visible,
  onClose,
  title,
  children,
  size = 'md',
  showCloseButton = true,
  closeOnBackdropPress = true,
  style,
  headerStyle,
  contentStyle,
  footer,
}) => {
  useEffect(() => {
    if (visible) {
      // Prevent body scroll when modal is open
    } else {
      // Restore body scroll when modal is closed
    }

    return () => {
      // Cleanup
    };
  }, [visible]);

  useEffect(() => {
    const handleEscape = () => {
      if (visible) {
        onClose();
      }
    };

    // Note: React Native doesn't have keyboard event for Escape like web
    // You can add hardware back button handling here if needed

    return () => {
      // Cleanup
    };
  }, [visible, onClose]);

  const handleBackdropPress = () => {
    if (closeOnBackdropPress) {
      onClose();
    }
  };

  const sizeStyles = {
    sm: { maxWidth: '80%', maxHeight: '60%' },
    md: { maxWidth: '90%', maxHeight: '70%' },
    lg: { maxWidth: '95%', maxHeight: '80%' },
    xl: { maxWidth: '98%', maxHeight: '90%' },
  };

  return (
    <RNModal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <TouchableOpacity
          style={styles.backdrop}
          activeOpacity={1}
          onPress={handleBackdropPress}
        >
          <View style={[styles.modal, sizeStyles[size], style]}>
            {(title || showCloseButton) && (
              <View style={[styles.header, headerStyle]}>
                <View style={styles.titleContainer}>
                  {title && (
                    <Text style={styles.title} numberOfLines={1}>
                      {title}
                    </Text>
                  )}
                </View>
                {showCloseButton && (
                  <TouchableOpacity
                    onPress={onClose}
                    style={styles.closeButton}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <Text style={styles.closeIcon}>✕</Text>
                  </TouchableOpacity>
                )}
              </View>
            )}

            <ScrollView
              style={[styles.content, contentStyle]}
              showsVerticalScrollIndicator={true}
              bounces={false}
            >
              {children}
            </ScrollView>

            {footer && <View style={styles.footer}>{footer}</View>}
          </View>
        </TouchableOpacity>
      </KeyboardAvoidingView>
    </RNModal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: tokens.spacing[4],
  },
  modal: {
    backgroundColor: tokens.colors.background.primary,
    borderRadius: tokens.borderRadius.xl,
    shadowColor: tokens.colors.neutral[900],
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 10,
    width: '100%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: tokens.spacing[6],
    paddingVertical: tokens.spacing[4],
    borderBottomWidth: 1,
    borderBottomColor: tokens.colors.neutral[200],
  },
  titleContainer: {
    flex: 1,
    marginRight: tokens.spacing[4],
  },
  title: {
    fontSize: tokens.typography.fontSizes.xl,
    fontWeight: tokens.typography.fontWeights.semibold,
    color: tokens.colors.text.primary,
    fontFamily: tokens.typography.fontFamilies.arabic[0],
  },
  closeButton: {
    padding: tokens.spacing[1],
  },
  closeIcon: {
    fontSize: tokens.typography.fontSizes.lg,
    color: tokens.colors.text.secondary,
    fontWeight: tokens.typography.fontWeights.bold,
  },
  content: {
    paddingHorizontal: tokens.spacing[6],
    paddingVertical: tokens.spacing[4],
    maxHeight: '70%',
  },
  footer: {
    paddingHorizontal: tokens.spacing[6],
    paddingVertical: tokens.spacing[4],
    borderTopWidth: 1,
    borderTopColor: tokens.colors.neutral[200],
  },
});












