import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { EsfStackParamList } from '../types';
import { EsfRequestScreen } from '../screens/esf/EsfRequestScreen';
import { EsfMatchesScreen } from '../screens/esf/EsfMatchesScreen';
import { EsfChatScreen } from '../screens/esf/EsfChatScreen';
import { EsfAvailabilityScreen } from '../screens/esf/EsfAvailabilityScreen';
import { colors } from '../../../lib/tokens';


const Stack = createNativeStackNavigator<EsfStackParamList>();

export const EsfNavigator: React.FC = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
        headerBackTitle: 'رجوع',
        animation: 'slide_from_right',
      }}>
      <Stack.Screen
        name="EsfRequest"
        component={EsfRequestScreen}
        options={{ title: 'طلب تبرع دم' }}
      />
      <Stack.Screen
        name="EsfMatches"
        component={EsfMatchesScreen}
        options={{ title: 'المتبرعون المتطابقون' }}
      />
      <Stack.Screen
        name="EsfChat"
        component={EsfChatScreen}
        options={{ title: 'المحادثة' }}
      />
      <Stack.Screen
        name="EsfAvailability"
        component={EsfAvailabilityScreen}
        options={{ title: 'حالة التوفر' }}
      />
    </Stack.Navigator>
  );
};












