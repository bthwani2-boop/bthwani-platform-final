import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SndStackParamList } from '../types';
import { SndRequestScreen } from '../screens/snd/SndRequestScreen';
import { SndTrackingScreen } from '../screens/snd/SndTrackingScreen';
import { colors } from '../../../lib/tokens';


const Stack = createNativeStackNavigator<SndStackParamList>();

export const SndNavigator: React.FC = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
        headerBackTitle: 'رجوع',
        animation: 'slide_from_right',
      }}>
      <Stack.Screen
        name="SndRequest"
        component={SndRequestScreen}
        options={{ title: 'طلب مساعدة' }}
      />
      <Stack.Screen
        name="SndTracking"
        component={SndTrackingScreen}
        options={{ title: 'تتبع الطلب' }}
      />
    </Stack.Navigator>
  );
};












