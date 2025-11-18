import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {ProfileStackParamList} from '../types';
import {ProfileScreen} from '../screens/profile/ProfileScreen';
import {SettingsScreen} from '../screens/profile/SettingsScreen';
import {BankAccountsScreen} from '../screens/profile/BankAccountsScreen';
import {DocumentsScreen} from '../screens/profile/DocumentsScreen';
import {NotificationsScreen} from '../screens/profile/NotificationsScreen';

const Stack = createNativeStackNavigator<ProfileStackParamList>();

export const ProfileNavigator: React.FC = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
        headerBackTitleVisible: false,
      }}>
      <Stack.Screen
        name="Profile"
        component={ProfileScreen}
        options={{title: 'الملف الشخصي'}}
      />
      <Stack.Screen
        name="Settings"
        component={SettingsScreen}
        options={{title: 'الإعدادات'}}
      />
      <Stack.Screen
        name="BankAccounts"
        component={BankAccountsScreen}
        options={{title: 'الحسابات البنكية'}}
      />
      <Stack.Screen
        name="Documents"
        component={DocumentsScreen}
        options={{title: 'المستندات'}}
      />
      <Stack.Screen
        name="Notifications"
        component={NotificationsScreen}
        options={{title: 'الإشعارات'}}
      />
    </Stack.Navigator>
  );
};

