import React, { useEffect } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import { useAuthStore } from '../store/authStore';
import { SplashScreen } from '../screens/onboarding/SplashScreen';
import { OnboardingScreen } from '../screens/onboarding/OnboardingScreen';
import { AuthNavigator } from './AuthNavigator';
import { MainNavigator } from './MainNavigator';
import { DshNavigator } from './DshNavigator';
import { KnzNavigator } from './KnzNavigator';
import { WltNavigator } from './WltNavigator';
import { AmnNavigator } from './AmnNavigator';
import { ArbNavigator } from './ArbNavigator';
import { KwdNavigator } from './KwdNavigator';
import { MrfNavigator } from './MrfNavigator';
import { EsfNavigator } from './EsfNavigator';
import { SndNavigator } from './SndNavigator';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { tokens } from '../../lib/tokens';
import { colors } from '../../../lib/tokens';


const Stack = createNativeStackNavigator<RootStackParamList>();

export const RootNavigator: React.FC = () => {
  const { isAuthenticated, isLoading, loadAuthState } = useAuthStore();

  useEffect(() => {
    loadAuthState();
  }, [loadAuthState]);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={tokens.colors.primary.main} />
      </View>
    );
  }

  return (
    <Stack.Navigator
      screenOptions={{ headerShown: false }}
      initialRouteName="Splash">
      <Stack.Screen name="Splash" component={SplashScreen} />
      <Stack.Screen name="Onboarding" component={OnboardingScreen} />
      <Stack.Screen name="Auth" component={AuthNavigator} />
      {isAuthenticated && (
        <>
          <Stack.Screen name="Main" component={MainNavigator} />
          <Stack.Screen name="Dsh" component={DshNavigator} />
          <Stack.Screen name="Knz" component={KnzNavigator} />
          <Stack.Screen name="Wlt" component={WltNavigator} />
          <Stack.Screen name="Amn" component={AmnNavigator} />
          <Stack.Screen name="Arb" component={ArbNavigator} />
          <Stack.Screen name="Kwd" component={KwdNavigator} />
          <Stack.Screen name="Mrf" component={MrfNavigator} />
          <Stack.Screen name="Esf" component={EsfNavigator} />
          <Stack.Screen name="Snd" component={SndNavigator} />
        </>
      )}
    </Stack.Navigator>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ffffff',
  },
});












