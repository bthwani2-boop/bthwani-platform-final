import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MainTabParamList } from '../types';
import { DashboardNavigator } from './DashboardNavigator';
import { OrdersNavigator } from './OrdersNavigator';
import { StoreNavigator } from './StoreNavigator';
import { FinanceNavigator } from './FinanceNavigator';
import { BookingsNavigator } from './BookingsNavigator';
import { ProfileNavigator } from './ProfileNavigator';
import { useTranslation } from 'react-i18next';
import { colors } from '../../../lib/tokens';


const Tab = createBottomTabNavigator<MainTabParamList>();

export const MainNavigator: React.FC = () => {
  const { t } = useTranslation();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary.main,
        tabBarInactiveTintColor: colors.neutral.muted,
      }}
    >
      <Tab.Screen
        name="Dashboard"
        component={DashboardNavigator}
        options={{
          title: t('dashboard.title'),
          tabBarLabel: t('dashboard.title'),
        }}
      />
      <Tab.Screen
        name="Orders"
        component={OrdersNavigator}
        options={{
          title: t('orders.title'),
          tabBarLabel: t('orders.title'),
        }}
      />
      <Tab.Screen
        name="Store"
        component={StoreNavigator}
        options={{
          title: t('store.title'),
          tabBarLabel: t('store.title'),
        }}
      />
      <Tab.Screen
        name="Finance"
        component={FinanceNavigator}
        options={{
          title: t('finance.title'),
          tabBarLabel: t('finance.title'),
        }}
      />
      <Tab.Screen
        name="Bookings"
        component={BookingsNavigator}
        options={{
          title: t('bookings.title'),
          tabBarLabel: t('bookings.title'),
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileNavigator}
        options={{
          title: t('profile.title'),
          tabBarLabel: t('profile.title'),
        }}
      />
    </Tab.Navigator>
  );
};










