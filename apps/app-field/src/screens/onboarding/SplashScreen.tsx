import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuthStore } from '../../store/authStore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors } from '../../../lib/tokens';


export const SplashScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { isAuthenticated, loadAuthState } = useAuthStore();

  useEffect(() => {
    const initializeApp = async () => {
      await loadAuthState();
      const hasSeenOnboarding = await AsyncStorage.getItem('hasSeenOnboarding');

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
  }, [navigation, loadAuthState, isAuthenticated]);

  return (
    <View style={styles.container}>
      <Text style={styles.logo}>BThwani</Text>
      <Text style={styles.tagline}>تطبيق الميدان</Text>
      <ActivityIndicator size="large" color={colors.primary.main} style={styles.loader} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.primary.main,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    ...typography.textVariants.displayLg,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: spacing[2],
  },
  tagline: {
    ...typography.textVariants.bodyLg,
    color: '#fff',
    opacity: 0.9,
    marginBottom: spacing[8],
  },
  loader: {
    marginTop: 32,
  },
});










