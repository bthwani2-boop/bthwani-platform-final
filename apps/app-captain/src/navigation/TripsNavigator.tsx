import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { TripsStackParamList } from '../types';
import { TripsListScreen } from '../screens/trips/TripsListScreen';
import { TripDetailsScreen } from '../screens/trips/TripDetailsScreen';
import { TripTrackingScreen } from '../screens/trips/TripTrackingScreen';
import { TripSOSScreen } from '../screens/trips/TripSOSScreen';
import { colors } from '../../../lib/tokens';


const Stack = createNativeStackNavigator<TripsStackParamList>();

export const TripsNavigator: React.FC = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
        headerBackTitleVisible: false,
      }}
    >
      <Stack.Screen name="TripsList" component={TripsListScreen} options={{ title: 'الرحلات' }} />
      <Stack.Screen
        name="TripDetails"
        component={TripDetailsScreen}
        options={{ title: 'تفاصيل الرحلة' }}
      />
      <Stack.Screen
        name="TripTracking"
        component={TripTrackingScreen}
        options={{ title: 'تتبع الرحلة' }}
      />
      <Stack.Screen name="TripSOS" component={TripSOSScreen} options={{ title: 'طلب مساعدة' }} />
    </Stack.Navigator>
  );
};










