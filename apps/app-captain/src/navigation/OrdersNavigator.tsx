import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { OrdersStackParamList } from '../types';
import { OrdersListScreen } from '../screens/orders/OrdersListScreen';
import { OrderDetailsScreen } from '../screens/orders/OrderDetailsScreen';
import { OrderTrackingScreen } from '../screens/orders/OrderTrackingScreen';
import { OrderChatScreen } from '../screens/orders/OrderChatScreen';
import { colors } from '../../../lib/tokens';


const Stack = createNativeStackNavigator<OrdersStackParamList>();

export const OrdersNavigator: React.FC = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
        headerBackTitleVisible: false,
      }}
    >
      <Stack.Screen name="OrdersList" component={OrdersListScreen} options={{ title: 'الطلبات' }} />
      <Stack.Screen
        name="OrderDetails"
        component={OrderDetailsScreen}
        options={{ title: 'تفاصيل الطلب' }}
      />
      <Stack.Screen
        name="OrderTracking"
        component={OrderTrackingScreen}
        options={{ title: 'تتبع الطلب' }}
      />
      <Stack.Screen
        name="OrderChat"
        component={OrderChatScreen}
        options={{ title: 'دردشة الطلب' }}
      />
    </Stack.Navigator>
  );
};










