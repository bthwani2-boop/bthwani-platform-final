import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ArbStackParamList } from '../types';
import { ArbOffersScreen } from '../screens/arb/ArbOffersScreen';
import { ArbBookingsScreen } from '../screens/arb/ArbBookingsScreen';
import { ArbBookingDetailsScreen } from '../screens/arb/ArbBookingDetailsScreen';
import { ArbChatScreen } from '../screens/arb/ArbChatScreen';
import { ArbEscrowStatusScreen } from '../screens/arb/ArbEscrowStatusScreen';
import { colors } from '../../../lib/tokens';


const Stack = createNativeStackNavigator<ArbStackParamList>();

export const ArbNavigator: React.FC = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
        headerBackTitle: 'رجوع',
        animation: 'slide_from_right',
      }}>
      <Stack.Screen
        name="ArbOffers"
        component={ArbOffersScreen}
        options={{ title: 'عروض العربون' }}
      />
      <Stack.Screen
        name="ArbBookings"
        component={ArbBookingsScreen}
        options={{ title: 'حجوزاتي' }}
      />
      <Stack.Screen
        name="ArbBookingDetails"
        component={ArbBookingDetailsScreen}
        options={{ title: 'تفاصيل الحجز' }}
      />
      <Stack.Screen
        name="ArbChat"
        component={ArbChatScreen}
        options={{ title: 'المحادثة' }}
      />
      <Stack.Screen
        name="ArbEscrowStatus"
        component={ArbEscrowStatusScreen}
        options={{ title: 'حالة العربون' }}
      />
    </Stack.Navigator>
  );
};












