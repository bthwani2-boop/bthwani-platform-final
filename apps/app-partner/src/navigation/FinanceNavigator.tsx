import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { FinanceStackParamList } from '../types';
import { FinanceHomeScreen } from '../screens/finance/FinanceHomeScreen';
import { WalletScreen } from '../screens/finance/WalletScreen';
import { TransactionsScreen } from '../screens/finance/TransactionsScreen';
import { SettlementsScreen } from '../screens/finance/SettlementsScreen';
import { SettlementDetailsScreen } from '../screens/finance/SettlementDetailsScreen';
import { colors } from '../../../lib/tokens';


const Stack = createNativeStackNavigator<FinanceStackParamList>();

export const FinanceNavigator: React.FC = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
        headerBackTitleVisible: false,
      }}
    >
      <Stack.Screen
        name="FinanceHome"
        component={FinanceHomeScreen}
        options={{ title: 'المالية' }}
      />
      <Stack.Screen name="Wallet" component={WalletScreen} options={{ title: 'المحفظة' }} />
      <Stack.Screen
        name="Transactions"
        component={TransactionsScreen}
        options={{ title: 'المعاملات' }}
      />
      <Stack.Screen
        name="Settlements"
        component={SettlementsScreen}
        options={{ title: 'التسويات' }}
      />
      <Stack.Screen
        name="SettlementDetails"
        component={SettlementDetailsScreen}
        options={{ title: 'تفاصيل التسوية' }}
      />
    </Stack.Navigator>
  );
};










