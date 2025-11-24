import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { MrfStackParamList } from '../types';
import { MrfReportsScreen } from '../screens/mrf/MrfReportsScreen';
import { MrfReportDetailsScreen } from '../screens/mrf/MrfReportDetailsScreen';
import { MrfMatchesScreen } from '../screens/mrf/MrfMatchesScreen';
import { MrfMatchDetailsScreen } from '../screens/mrf/MrfMatchDetailsScreen';
import { MrfChatScreen } from '../screens/mrf/MrfChatScreen';
import { MrfCreateReportScreen } from '../screens/mrf/MrfCreateReportScreen';
import { colors } from '../../../lib/tokens';


const Stack = createNativeStackNavigator<MrfStackParamList>();

export const MrfNavigator: React.FC = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
        headerBackTitle: 'رجوع',
        animation: 'slide_from_right',
      }}>
      <Stack.Screen
        name="MrfReports"
        component={MrfReportsScreen}
        options={{ title: 'بلاغاتي' }}
      />
      <Stack.Screen
        name="MrfReportDetails"
        component={MrfReportDetailsScreen}
        options={{ title: 'تفاصيل البلاغ' }}
      />
      <Stack.Screen
        name="MrfMatches"
        component={MrfMatchesScreen}
        options={{ title: 'التطابقات' }}
      />
      <Stack.Screen
        name="MrfMatchDetails"
        component={MrfMatchDetailsScreen}
        options={{ title: 'تفاصيل التطابق' }}
      />
      <Stack.Screen
        name="MrfChat"
        component={MrfChatScreen}
        options={{ title: 'المحادثة' }}
      />
      <Stack.Screen
        name="MrfCreateReport"
        component={MrfCreateReportScreen}
        options={{ title: 'إنشاء بلاغ' }}
      />
    </Stack.Navigator>
  );
};












