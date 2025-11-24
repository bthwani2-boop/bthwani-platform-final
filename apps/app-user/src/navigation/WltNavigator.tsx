import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { WltStackParamList } from '../types';
import { WalletScreen } from '../screens/wallet/WalletScreen';
import { WltTransactionsScreen } from '../screens/wallet/WltTransactionsScreen';
import { WltPaymentMethodsScreen } from '../screens/wallet/WltPaymentMethodsScreen';
import { WltPaymentIntentScreen } from '../screens/wallet/WltPaymentIntentScreen';
import { colors } from '../../../lib/tokens';


const Stack = createNativeStackNavigator<WltStackParamList>();

export const WltNavigator: React.FC = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
        headerBackTitle: 'رجوع',
        animation: 'slide_from_right',
      }}>
      <Stack.Screen
        name="WltWallet"
        component={WalletScreen}
        options={{ title: 'المحفظة' }}
      />
      <Stack.Screen
        name="WltTransactions"
        component={WltTransactionsScreen}
        options={{ title: 'الحركات المالية' }}
      />
      <Stack.Screen
        name="WltPaymentMethods"
        component={WltPaymentMethodsScreen}
        options={{ title: 'طرق الدفع' }}
      />
      <Stack.Screen
        name="WltPaymentIntent"
        component={WltPaymentIntentScreen}
        options={{ title: 'حالة الدفع' }}
      />
    </Stack.Navigator>
  );
};












