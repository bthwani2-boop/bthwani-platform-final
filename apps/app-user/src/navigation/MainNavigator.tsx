import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MainTabParamList } from '../types';
import { HomeScreen } from '../screens/home/HomeScreen';
import { OrdersScreen } from '../screens/orders/OrdersScreen';
import { WltNavigator } from './WltNavigator';
import { ProfileNavigator } from './ProfileNavigator';
import { NotificationsNavigator } from './NotificationsNavigator';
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
      }}>
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          title: t('home.title'),
          tabBarLabel: t('home.title'),
          headerShown: true,
        }}
      />
      <Tab.Screen
        name="Orders"
        component={OrdersScreen}
        options={{
          title: t('dsh.orders'),
          tabBarLabel: t('dsh.orders'),
          headerShown: true,
        }}
      />
      <Tab.Screen
        name="Wallet"
        component={WltNavigator}
        options={{
          title: t('wallet.title'),
          tabBarLabel: t('wallet.title'),
        }}
      />
      <Tab.Screen
        name="Notifications"
        component={NotificationsNavigator}
        options={{
          title: 'الإشعارات',
          tabBarLabel: 'الإشعارات',
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileNavigator}
        options={{
          title: 'الملف الشخصي',
          tabBarLabel: 'الملف الشخصي',
        }}
      />
    </Tab.Navigator>
  );
};












