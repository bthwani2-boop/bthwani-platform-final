import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MainTabParamList } from '../types';
import { DashboardNavigator } from './DashboardNavigator';
import { OrdersNavigator } from './OrdersNavigator';
import { TripsNavigator } from './TripsNavigator';
import { EarningsNavigator } from './EarningsNavigator';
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
        name="Trips"
        component={TripsNavigator}
        options={{
          title: t('trips.title'),
          tabBarLabel: t('trips.title'),
        }}
      />
      <Tab.Screen
        name="Earnings"
        component={EarningsNavigator}
        options={{
          title: t('earnings.title'),
          tabBarLabel: t('earnings.title'),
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










