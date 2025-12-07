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
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { AuthStackParamList } from '../../types';
import { useAuthStore } from '../../store/authStore';
import { colors, spacing, typography } from '../../../lib/tokens';


type NavigationProp = NativeStackNavigationProp<AuthStackParamList, 'Verify'>;
type RouteProp = {
  params: { phoneNumber: string };
};

export const VerifyScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteProp>();
  const { verify, isLoading, error } = useAuthStore();
  const [code, setCode] = useState('');

  const handleVerify = async () => {
    if (!code.trim() || code.length !== 6) {
      Alert.alert('خطأ', 'الرجاء إدخال رمز التحقق (6 أرقام)');
      return;
    }

    try {
      await verify({
        phoneNumber: route.params.phoneNumber,
        code: code.trim(),
      });
      navigation.reset({
        index: 0,
        routes: [{ name: 'Main' }],
      });
    } catch (err) {
      Alert.alert('خطأ', error || 'فشل التحقق من الرمز');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>{t('auth.verify')}</Text>
        <Text style={styles.subtitle}>أدخل رمز التحقق المرسل إلى {route.params.phoneNumber}</Text>

        <TextInput
          style={styles.input}
          placeholder={t('auth.verificationCode')}
          placeholderTextColor={colors.neutral.muted}
          value={code}
          onChangeText={setCode}
          keyboardType="number-pad"
          maxLength={6}
        />

        <TouchableOpacity
          style={[styles.button, isLoading && styles.buttonDisabled]}
          onPress={handleVerify}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color={colors.primary.onPrimary} />
          ) : (
            <Text style={styles.buttonText}>{t('auth.verifyCode')}</Text>
          )}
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
    padding: spacing[6],
  },
  title: {
    ...typography.textVariants.displayLg,
    fontWeight: 'bold',
    color: colors.text.primary,
    marginBottom: spacing[2],
    textAlign: 'center',
  },
  subtitle: {
    ...typography.textVariants.bodyLg,
    color: colors.neutral.textSubtle,
    marginBottom: spacing[8],
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: colors.neutral.border,
    borderRadius: 8,
    padding: spacing[4],
    ...typography.textVariants.bodyLg,
    marginBottom: spacing[6],
    backgroundColor: colors.neutral.backgroundAlt,
    textAlign: 'center',
    letterSpacing: 8,
  },
  button: {
    backgroundColor: colors.primary.main,
    padding: spacing[4],
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: colors.primary.onPrimary,
    ...typography.textVariants.subheadingMd,
    fontWeight: 'bold',
  },
});





