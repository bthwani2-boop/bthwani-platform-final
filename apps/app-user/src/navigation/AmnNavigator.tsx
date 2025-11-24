import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AmnStackParamList } from '../types';
import { AmnQuoteScreen } from '../screens/amn/AmnQuoteScreen';
import { AmnTripsScreen } from '../screens/amn/AmnTripsScreen';
import { AmnTripDetailsScreen } from '../screens/amn/AmnTripDetailsScreen';
import { AmnTripTrackingScreen } from '../screens/amn/AmnTripTrackingScreen';
import { AmnTripRateScreen } from '../screens/amn/AmnTripRateScreen';
import { AmnRidesScreen } from '../screens/amn/AmnRidesScreen';
import { colors } from '../../../lib/tokens';


const Stack = createNativeStackNavigator<AmnStackParamList>();

export const AmnNavigator: React.FC = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
        headerBackTitle: 'رجوع',
        animation: 'slide_from_right',
      }}>
      <Stack.Screen
        name="AmnQuote"
        component={AmnQuoteScreen}
        options={{ title: 'طلب عرض سعر' }}
      />
      <Stack.Screen
        name="AmnTrips"
        component={AmnTripsScreen}
        options={{ title: 'رحلاتي' }}
      />
      <Stack.Screen
        name="AmnTripDetails"
        component={AmnTripDetailsScreen}
        options={{ title: 'تفاصيل الرحلة' }}
      />
      <Stack.Screen
        name="AmnTripTracking"
        component={AmnTripTrackingScreen}
        options={{ title: 'تتبع الرحلة' }}
      />
      <Stack.Screen
        name="AmnTripRate"
        component={AmnTripRateScreen}
        options={{ title: 'تقييم الرحلة' }}
      />
      <Stack.Screen
        name="AmnRides"
        component={AmnRidesScreen}
        options={{ title: 'رحلات النقل الآمن' }}
      />
    </Stack.Navigator>
  );
};












