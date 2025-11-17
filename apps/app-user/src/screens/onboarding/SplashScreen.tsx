import React, {useEffect} from 'react';
import {View, Text, StyleSheet, ActivityIndicator} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {useAuthStore} from '../../store/authStore';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const SplashScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const {isAuthenticated, loadAuthState} = useAuthStore();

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
            routes: [{name: 'Onboarding'}],
          });
        } else if (isAuthenticated) {
          navigation.reset({
            index: 0,
            routes: [{name: 'Main'}],
          });
        } else {
          navigation.reset({
            index: 0,
            routes: [{name: 'Auth'}],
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
      <ActivityIndicator
        size="large"
        color="#0066CC"
        style={styles.loader}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0066CC',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  tagline: {
    fontSize: 16,
    color: '#fff',
    opacity: 0.9,
    marginBottom: 32,
  },
  loader: {
    marginTop: 32,
  },
});

