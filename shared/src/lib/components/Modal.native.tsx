import React, { useEffect } from 'react';
import { Modal as RNModal, View, TouchableOpacity, ViewStyle, ScrollView } from 'react-native';
import { Text } from './Text';
import { colors, designSpacing as spacing } from '../../ui/theme';

export interface ModalProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  closeOnBackdropPress?: boolean;
}

export const Modal: React.FC<ModalProps> = ({
  visible,
  onClose,
  title,
  children,
  footer,
  closeOnBackdropPress = true,
}) => {
  const handleBackdropPress = () => {
    if (closeOnBackdropPress) {
      onClose();
    }
  };

  const modalContent: ViewStyle = {
    backgroundColor: colors.background.primary,
    borderRadius: spacing.borderRadius.xl,
    margin: spacing.spacing[6],
    maxHeight: '80%',
    ...spacing.shadows.xl,
  };

  const headerStyle: ViewStyle = {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.layoutSpacing.modalPadding,
    borderBottomWidth: 1,
    borderBottomColor: colors.neutral.border,
  };

  const bodyStyle: ViewStyle = {
    padding: spacing.layoutSpacing.modalPadding,
    maxHeight: 400,
  };

  const footerStyle: ViewStyle = {
    padding: spacing.layoutSpacing.modalPadding,
    borderTopWidth: 1,
    borderTopColor: colors.neutral.border,
    backgroundColor: colors.neutral.surface,
    borderBottomLeftRadius: spacing.borderRadius.xl,
    borderBottomRightRadius: spacing.borderRadius.xl,
  };

  return (
    <RNModal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={{
          flex: 1,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          justifyContent: 'center',
        }}
        activeOpacity={1}
        onPress={handleBackdropPress}
      >
        <TouchableOpacity
          style={modalContent}
          activeOpacity={1}
          onPress={() => {}} // Prevent backdrop press when tapping modal content
        >
          {/* Header */}
          {(title) && (
            <View style={headerStyle}>
              <Text variant="title1" style={{ flex: 1 }}>
                {title}
              </Text>
              <TouchableOpacity
                onPress={onClose}
                style={{
                  padding: spacing.spacing[2],
                  marginLeft: spacing.spacing[2],
                }}
              >
                <Text variant="headline2" color={colors.neutral.muted}>×</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Body */}
          <ScrollView style={bodyStyle} showsVerticalScrollIndicator={false}>
            {children}
          </ScrollView>

          {/* Footer */}
          {footer && (
            <View style={footerStyle}>
              {footer}
            </View>
          )}
        </TouchableOpacity>
      </TouchableOpacity>
    </RNModal>
  );
};
