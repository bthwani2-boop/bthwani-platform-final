import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { BookingsStackParamList } from '../types';
import { BookingsListScreen } from '../screens/bookings/BookingsListScreen';
import { BookingDetailsScreen } from '../screens/bookings/BookingDetailsScreen';
import { BookingChatScreen } from '../screens/bookings/BookingChatScreen';
import { colors } from '../../../lib/tokens';


const Stack = createNativeStackNavigator<BookingsStackParamList>();

export const BookingsNavigator: React.FC = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
        headerBackTitleVisible: false,
      }}
    >
      <Stack.Screen
        name="BookingsList"
        component={BookingsListScreen}
        options={{ title: 'الحجوزات' }}
      />
      <Stack.Screen
        name="BookingDetails"
        component={BookingDetailsScreen}
        options={{ title: 'تفاصيل الحجز' }}
      />
      <Stack.Screen
        name="BookingChat"
        component={BookingChatScreen}
        options={{ title: 'دردشة الحجز' }}
      />
    </Stack.Navigator>
  );
};










