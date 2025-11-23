import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { KnzStackParamList } from '../types';
import { KnzHomeScreen } from '../screens/knz/KnzHomeScreen';
import { KnzCategoriesScreen } from '../screens/knz/KnzCategoriesScreen';
import { KnzSearchScreen } from '../screens/knz/KnzSearchScreen';
import { KnzListingDetailsScreen } from '../screens/knz/KnzListingDetailsScreen';
import { KnzCreateListingScreen } from '../screens/knz/KnzCreateListingScreen';
import { KnzEditListingScreen } from '../screens/knz/KnzEditListingScreen';
import { KnzCreateOrderScreen } from '../screens/knz/KnzCreateOrderScreen';
import { KnzOrdersScreen } from '../screens/knz/KnzOrdersScreen';
import { KnzSellerOrdersScreen } from '../screens/knz/KnzSellerOrdersScreen';
import { KnzMessagesScreen } from '../screens/knz/KnzMessagesScreen';
import { KnzSellerMessagesScreen } from '../screens/knz/KnzSellerMessagesScreen';
import { KnzChatThreadScreen } from '../screens/knz/KnzChatThreadScreen';
import { KnzFavoritesScreen } from '../screens/knz/KnzFavoritesScreen';
import { KnzMyListingsScreen } from '../screens/knz/KnzMyListingsScreen';
import { KnzSellerPerformanceScreen } from '../screens/knz/KnzSellerPerformanceScreen';
import { colors } from '../../../lib/tokens';


const Stack = createNativeStackNavigator<KnzStackParamList>();

export const KnzNavigator: React.FC = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
        headerBackTitle: 'رجوع',
        animation: 'slide_from_right',
      }}>
      <Stack.Screen
        name="KnzHome"
        component={KnzHomeScreen}
        options={{ title: 'السوق' }}
      />
      <Stack.Screen
        name="KnzCategories"
        component={KnzCategoriesScreen}
        options={{ title: 'فئات السوق' }}
      />
      <Stack.Screen
        name="KnzSearch"
        component={KnzSearchScreen}
        options={{ title: 'البحث' }}
      />
      <Stack.Screen
        name="KnzListingDetails"
        component={KnzListingDetailsScreen}
        options={{ title: 'تفاصيل القائمة' }}
      />
      <Stack.Screen
        name="KnzCreateListing"
        component={KnzCreateListingScreen}
        options={{ title: 'إنشاء قائمة' }}
      />
      <Stack.Screen
        name="KnzEditListing"
        component={KnzEditListingScreen}
        options={{ title: 'تعديل القائمة' }}
      />
      <Stack.Screen
        name="KnzCreateOrder"
        component={KnzCreateOrderScreen}
        options={{ title: 'إنشاء طلب' }}
      />
      <Stack.Screen
        name="KnzOrders"
        component={KnzOrdersScreen}
        options={{ title: 'طلباتي' }}
      />
      <Stack.Screen
        name="KnzSellerOrders"
        component={KnzSellerOrdersScreen}
        options={{ title: 'طلبات البيع' }}
      />
      <Stack.Screen
        name="KnzMessages"
        component={KnzMessagesScreen}
        options={{ title: 'الرسائل' }}
      />
      <Stack.Screen
        name="KnzSellerMessages"
        component={KnzSellerMessagesScreen}
        options={{ title: 'رسائل البيع' }}
      />
      <Stack.Screen
        name="KnzChatThread"
        component={KnzChatThreadScreen}
        options={{ title: 'المحادثة' }}
      />
      <Stack.Screen
        name="KnzFavorites"
        component={KnzFavoritesScreen}
        options={{ title: 'المفضلة' }}
      />
      <Stack.Screen
        name="KnzMyListings"
        component={KnzMyListingsScreen}
        options={{ title: 'قوائمي' }}
      />
      <Stack.Screen
        name="KnzSellerPerformance"
        component={KnzSellerPerformanceScreen}
        options={{ title: 'أداء البيع' }}
      />
    </Stack.Navigator>
  );
};












