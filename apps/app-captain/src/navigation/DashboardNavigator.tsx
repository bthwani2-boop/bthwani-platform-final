import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { DashboardStackParamList } from '../types';
import { DashboardScreen } from '../screens/dashboard/DashboardScreen';
import { StatsScreen } from '../screens/dashboard/StatsScreen';
import { AvailabilityScreen } from '../screens/dashboard/AvailabilityScreen';
import { colors } from '../../../lib/tokens';


const Stack = createNativeStackNavigator<DashboardStackParamList>();

export const DashboardNavigator: React.FC = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
        headerBackTitleVisible: false,
      }}
    >
      <Stack.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{ title: 'لوحة التحكم' }}
      />
      <Stack.Screen name="Stats" component={StatsScreen} options={{ title: 'الإحصائيات' }} />
      <Stack.Screen
        name="Availability"
        component={AvailabilityScreen}
        options={{ title: 'التوفر' }}
      />
    </Stack.Navigator>
  );
};










