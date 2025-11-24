import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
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
      <Text style={styles.title}>مرحباً بك في تطبيق الكابتن</Text>
      <Text style={styles.description}>إدارة طلبات التوصيل والرحلات والأرباح من مكان واحد</Text>
      <TouchableOpacity style={styles.button} onPress={handleGetStarted}>
        <Text style={styles.buttonText}>ابدأ الآن</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    padding: padding: spacing[6],
  },
  title: {
    ...typography.textVariants.headingLg,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: spacing[4],
    textAlign: 'center',
  },
  description: {
    ...typography.textVariants.bodyLg,
    color: colors.neutral.textSubtle,
    textAlign: 'center',
    marginBottom: 48,
  },
  button: {
    backgroundColor: colors.primary.main,
    paddingHorizontal: 48,
    paddingVertical: 16,
    borderRadius: 8,
  },
  buttonText: {
    color: '#fff',
    ...typography.textVariants.subheadingMd,
    fontWeight: 'bold',
  },
});










