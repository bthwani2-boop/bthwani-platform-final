import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { OrdersStackParamList } from '../types';
import { OrdersNavigator } from './OrdersNavigator';
import { colors } from '../../../lib/tokens';


const Stack = createNativeStackNavigator<OrdersStackParamList>();

export const DshNavigator: React.FC = () => {
  return <OrdersNavigator />;
};










