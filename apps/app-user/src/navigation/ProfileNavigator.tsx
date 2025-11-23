import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ProfileStackParamList } from '../types';
import { ProfileScreen } from '../screens/profile/ProfileScreen';
import { SettingsScreen } from '../screens/profile/SettingsScreen';
import { AddressesScreen } from '../screens/profile/AddressesScreen';
import { SupportScreen } from '../screens/profile/SupportScreen';
import { colors } from '../../../lib/tokens';


const Stack = createNativeStackNavigator<ProfileStackParamList>();

export const ProfileNavigator: React.FC = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
        headerBackTitle: 'رجوع',
        animation: 'slide_from_right',
      }}>
      <Stack.Screen
        name="ProfileMain"
        component={ProfileScreen}
        options={{ title: 'الملف الشخصي' }}
      />
      <Stack.Screen
        name="Settings"
        component={SettingsScreen}
        options={{ title: 'الإعدادات' }}
      />
      <Stack.Screen
        name="Addresses"
        component={AddressesScreen}
        options={{ title: 'العناوين' }}
      />
      <Stack.Screen
        name="Support"
        component={SupportScreen}
        options={{ title: 'الدعم والمساعدة' }}
      />
    </Stack.Navigator>
  );
};












