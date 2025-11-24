import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { TasksStackParamList } from '../types';
import { TasksListScreen } from '../screens/tasks/TasksListScreen';
import { TaskDetailsScreen } from '../screens/tasks/TaskDetailsScreen';
import { colors } from '../../../lib/tokens';


const Stack = createNativeStackNavigator<TasksStackParamList>();

export const TasksNavigator: React.FC = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
        headerBackTitleVisible: false,
      }}
    >
      <Stack.Screen name="TasksList" component={TasksListScreen} options={{ title: 'المهام' }} />
      <Stack.Screen
        name="TaskDetails"
        component={TaskDetailsScreen}
        options={{ title: 'تفاصيل المهمة' }}
      />
    </Stack.Navigator>
  );
};










