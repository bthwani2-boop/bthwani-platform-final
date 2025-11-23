import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MainTabParamList } from '../types';
import { DashboardNavigator } from './DashboardNavigator';
import { PartnersNavigator } from './PartnersNavigator';
import { TasksNavigator } from './TasksNavigator';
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
        name="Partners"
        component={PartnersNavigator}
        options={{
          title: t('partners.title'),
          tabBarLabel: t('partners.title'),
        }}
      />
      <Tab.Screen
        name="Tasks"
        component={TasksNavigator}
        options={{
          title: t('dashboard.tasks'),
          tabBarLabel: t('dashboard.tasks'),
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










