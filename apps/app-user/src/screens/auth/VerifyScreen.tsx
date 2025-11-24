import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '../../store/authStore';
import { colors } from '../../../lib/tokens';


export const VerifyScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const route = useRoute();
  const { phoneNumber } = route.params as { phoneNumber: string };
  const { verify, isLoading, error } = useAuthStore();
  const [code, setCode] = useState('');

  const handleVerify = async () => {
    if (!code.trim() || code.length !== 6) {
      Alert.alert('خطأ', 'الرجاء إدخال رمز التحقق (6 أرقام)');
      return;
    }

    try {
      await verify({ phoneNumber, code: code.trim() });
      // Navigation will be handled by RootNavigator after successful auth
    } catch (err) {
      Alert.alert('خطأ', error || 'فشل التحقق من الرمز');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>{t('auth.verify')}</Text>
        <Text style={styles.subtitle}>
          أدخل رمز التحقق الذي تم إرساله إلى {phoneNumber}
        </Text>

        <TextInput
          style={styles.input}
          placeholder={t('auth.verificationCode')}
          placeholderTextColor={colors.neutral.muted}
          value={code}
          onChangeText={setCode}
          keyboardType="number-pad"
          maxLength={6}
          textAlign="center"
        />

        <TouchableOpacity
          style={[styles.button, isLoading && styles.buttonDisabled]}
          onPress={handleVerify}
          disabled={isLoading}>
          {isLoading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>{t('auth.verifyCode')}</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity style={styles.resendButton}>
          <Text style={styles.resendText}>{t('auth.resendCode')}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    padding: padding: spacing[6],
  },
  title: {
    ...typography.textVariants.displayLg,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: spacing[2],
    textAlign: 'right',
  },
  subtitle: {
    ...typography.textVariants.bodyLg,
    color: colors.neutral.textSubtle,
    marginBottom: spacing[8],
    textAlign: 'right',
  },
  input: {
    borderWidth: 1,
    borderColor: colors.neutral.border,
    borderRadius: 8,
    padding: padding: spacing[4],
    ...typography.textVariants.headingMd,
    marginBottom: spacing[4],
    backgroundColor: colors.neutral.backgroundAlt,
    letterSpacing: 8,
  },
  button: {
    backgroundColor: colors.primary.main,
    padding: padding: spacing[4],
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#fff',
    ...typography.textVariants.bodyLg,
    fontWeight: '600',
  },
  resendButton: {
    marginTop: 16,
    alignItems: 'center',
  },
  resendText: {
    color: colors.primary.main,
    ...typography.textVariants.bodyMd,
  },
});












