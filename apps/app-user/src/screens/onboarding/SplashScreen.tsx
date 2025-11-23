import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuthStore } from '../../store/authStore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { tokens } from '../../lib/tokens';
import { colors } from '../../../lib/tokens';


export const SplashScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { isAuthenticated, loadAuthState } = useAuthStore();

  useEffect(() => {
    const initializeApp = async () => {
      // Load auth state
      await loadAuthState();

      // Check if user has seen onboarding
      const hasSeenOnboarding = await AsyncStorage.getItem('hasSeenOnboarding');

      // Wait a bit for splash animation
      setTimeout(() => {
        if (!hasSeenOnboarding) {
          navigation.reset({
            index: 0,
            routes: [{ name: 'Onboarding' }],
          });
        } else if (isAuthenticated) {
          navigation.reset({
            index: 0,
            routes: [{ name: 'Main' }],
          });
        } else {
          navigation.reset({
            index: 0,
            routes: [{ name: 'Auth' }],
          });
        }
      }, 2000);
    };

    initializeApp();
  }, [navigation, loadAuthState]);

  return (
    <View style={styles.container}>
      <Text style={styles.logo}>BThwani</Text>
      <Text style={styles.tagline}>منصة الخدمات الشاملة</Text>
      <ActivityIndicator size="large" color={tokens.colors.primary.onPrimary} style={styles.loader} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: tokens.colors.primary.main,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    fontSize: tokens.typography.fontSizes['5xl'],
    fontWeight: tokens.typography.fontWeights.bold,
    color: tokens.colors.primary.onPrimary,
    marginBottom: tokens.spacing[2],
    fontFamily: tokens.typography.fontFamilies.arabic[0],
  },
  tagline: {
    fontSize: tokens.typography.fontSizes.base,
    color: tokens.colors.primary.onPrimary,
    opacity: 0.9,
    marginBottom: tokens.spacing[8],
    fontFamily: tokens.typography.fontFamilies.arabic[0],
  },
  loader: {
    marginTop: tokens.spacing[8],
  },
});












