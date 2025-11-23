import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { NotificationsStackParamList } from '../types';
import { NotificationsScreen } from '../screens/notifications/NotificationsScreen';
import { NotificationDetailsScreen } from '../screens/notifications/NotificationDetailsScreen';
import { colors } from '../../../lib/tokens';


const Stack = createNativeStackNavigator<NotificationsStackParamList>();

export const NotificationsNavigator: React.FC = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
        headerBackTitle: 'رجوع',
        animation: 'slide_from_right',
      }}>
      <Stack.Screen
        name="NotificationsList"
        component={NotificationsScreen}
        options={{ title: 'الإشعارات' }}
      />
      <Stack.Screen
        name="NotificationDetails"
        component={NotificationDetailsScreen}
        options={{ title: 'تفاصيل الإشعار' }}
      />
    </Stack.Navigator>
  );
};












