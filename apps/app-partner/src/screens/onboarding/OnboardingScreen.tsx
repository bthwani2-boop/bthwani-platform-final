import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { tokens } from '../../lib/tokens';
import { Button } from '../../components/ui/Button';
import { colors } from '../../../lib/tokens';


export const OnboardingScreen: React.FC = () => {
  const navigation = useNavigation<any>();

  const handleGetStarted = async () => {
    await AsyncStorage.setItem('hasSeenOnboarding', 'true');
    navigation.reset({
      index: 0,
      routes: [{ name: 'Auth' }],
    });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>مرحباً بك في تطبيق الشريك</Text>
      <Text style={styles.description}>إدارة طلباتك ومتجرك وماليتك من مكان واحد</Text>
      <Button
        variant="primary"
        onPress={handleGetStarted}
        style={styles.button}
      >
        ابدأ الآن
      </Button>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: tokens.colors.background.primary,
    justifyContent: 'center',
    alignItems: 'center',
    padding: tokens.spacing[6],
  },
  title: {
    fontSize: tokens.typography.fontSizes['3xl'],
    fontWeight: tokens.typography.fontWeights.bold,
    color: tokens.colors.text.primary,
    marginBottom: tokens.spacing[4],
    textAlign: 'center',
    fontFamily: tokens.typography.fontFamilies.arabic[0],
  },
  description: {
    fontSize: tokens.typography.fontSizes.base,
    color: tokens.colors.text.secondary,
    textAlign: 'center',
    marginBottom: tokens.spacing[12],
    fontFamily: tokens.typography.fontFamilies.arabic[0],
  },
  button: {
    minWidth: tokens.spacing[24],
  },
});










