import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { EarningsStackParamList } from '../types';
import { EarningsHomeScreen } from '../screens/earnings/EarningsHomeScreen';
import { WalletScreen } from '../screens/earnings/WalletScreen';
import { TransactionsScreen } from '../screens/earnings/TransactionsScreen';
import { SettlementsScreen } from '../screens/earnings/SettlementsScreen';
import { SettlementDetailsScreen } from '../screens/earnings/SettlementDetailsScreen';
import { colors } from '../../../lib/tokens';


const Stack = createNativeStackNavigator<EarningsStackParamList>();

export const EarningsNavigator: React.FC = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
        headerBackTitleVisible: false,
      }}
    >
      <Stack.Screen
        name="EarningsHome"
        component={EarningsHomeScreen}
        options={{ title: 'الأرباح' }}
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










