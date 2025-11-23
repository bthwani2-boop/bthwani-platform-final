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
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { AuthStackParamList } from '../../types';
import { useAuthStore } from '../../store/authStore';
import { colors } from '../../../lib/tokens';

type NavigationProp = NativeStackNavigationProp<AuthStackParamList, 'Login'>;

export const LoginScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp>();
  const { login, quickLogin, isLoading, error } = useAuthStore();
  const [phoneNumber, setPhoneNumber] = useState('');

  const handleLogin = async () => {
    if (!phoneNumber.trim()) {
      Alert.alert('خطأ', 'الرجاء إدخال رقم الهاتف');
      return;
    }

    try {
      await login({ phoneNumber: phoneNumber.trim() });
      navigation.navigate('Verify', { phoneNumber: phoneNumber.trim() });
    } catch (err) {
      Alert.alert('خطأ', error || 'فشل تسجيل الدخول');
    }
  };

  const handleQuickLogin = async () => {
    try {
      await quickLogin();
    } catch (err) {
      Alert.alert('خطأ', 'فشل الدخول السريع');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>{t('auth.login')}</Text>
        <Text style={styles.subtitle}>أدخل رقم هاتفك للبدء</Text>

        <TextInput
          style={styles.input}
          placeholder={t('auth.phoneNumber')}
          placeholderTextColor={colors.neutral.muted}
          value={phoneNumber}
          onChangeText={setPhoneNumber}
          keyboardType="phone-pad"
          autoComplete="tel"
          textContentType="telephoneNumber"
        />

        <TouchableOpacity
          style={[styles.button, isLoading && styles.buttonDisabled]}
          onPress={handleLogin}
          disabled={isLoading}>
          {isLoading ? (
            <ActivityIndicator color={colors.primary.onPrimary} />
          ) : (
            <Text style={styles.buttonText}>{t('auth.sendCode')}</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.quickLoginButton, isLoading && styles.buttonDisabled]}
          onPress={handleQuickLogin}
          disabled={isLoading}>
          <Text style={styles.quickLoginText}>🚀 دخول سريع (وضع التطوير)</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  title: {
    ...typography.textVariants.displayLg,
    fontWeight: 'bold',
    color: colors.text.primary,
    marginBottom: 8,
    textAlign: 'right',
  },
  subtitle: {
    fontSize: 16,
    color: colors.neutral.textSubtle,
    marginBottom: 32,
    textAlign: 'right',
  },
  input: {
    borderWidth: 1,
    borderColor: colors.neutral.border,
    borderRadius: 8,
    padding: 16,
    fontSize: 16,
    marginBottom: 16,
    textAlign: 'right',
    backgroundColor: colors.neutral.backgroundAlt,
  },
  button: {
    backgroundColor: colors.primary.main,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: colors.primary.onPrimary,
    fontSize: 16,
    fontWeight: '600',
  },
  quickLoginButton: {
    backgroundColor: colors.semantic.success,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 12,
  },
  quickLoginText: {
    color: colors.background.primary,
    fontSize: 14,
    fontWeight: '600',
  },
});












