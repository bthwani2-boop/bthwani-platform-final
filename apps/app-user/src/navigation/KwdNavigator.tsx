import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { KwdStackParamList } from '../types';
import { KwdSearchScreen } from '../screens/kwd/KwdSearchScreen';
import { KwdDetailsScreen } from '../screens/kwd/KwdDetailsScreen';
import { KwdCreateScreen } from '../screens/kwd/KwdCreateScreen';
import { colors } from '../../../lib/tokens';


const Stack = createNativeStackNavigator<KwdStackParamList>();

export const KwdNavigator: React.FC = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
        headerBackTitle: 'رجوع',
        animation: 'slide_from_right',
      }}>
      <Stack.Screen
        name="KwdSearch"
        component={KwdSearchScreen}
        options={{ title: 'البحث عن وظائف' }}
      />
      <Stack.Screen
        name="KwdDetails"
        component={KwdDetailsScreen}
        options={{ title: 'تفاصيل الوظيفة' }}
      />
      <Stack.Screen
        name="KwdCreate"
        component={KwdCreateScreen}
        options={{ title: 'إنشاء إعلان وظيفة' }}
      />
    </Stack.Navigator>
  );
};












