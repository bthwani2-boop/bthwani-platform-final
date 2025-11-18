import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {StoreStackParamList} from '../types';
import {StoreHomeScreen} from '../screens/store/StoreHomeScreen';
import {ProductsScreen} from '../screens/store/ProductsScreen';
import {ProductDetailsScreen} from '../screens/store/ProductDetailsScreen';
import {ProductCreateScreen} from '../screens/store/ProductCreateScreen';
import {ProductEditScreen} from '../screens/store/ProductEditScreen';
import {InventoryScreen} from '../screens/store/InventoryScreen';
import {ZonesScreen} from '../screens/store/ZonesScreen';
import {PoliciesScreen} from '../screens/store/PoliciesScreen';
import {SlotsScreen} from '../screens/store/SlotsScreen';

const Stack = createNativeStackNavigator<StoreStackParamList>();

export const StoreNavigator: React.FC = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
        headerBackTitleVisible: false,
      }}>
      <Stack.Screen
        name="StoreHome"
        component={StoreHomeScreen}
        options={{title: 'المتجر'}}
      />
      <Stack.Screen
        name="Products"
        component={ProductsScreen}
        options={{title: 'المنتجات'}}
      />
      <Stack.Screen
        name="ProductDetails"
        component={ProductDetailsScreen}
        options={{title: 'تفاصيل المنتج'}}
      />
      <Stack.Screen
        name="ProductCreate"
        component={ProductCreateScreen}
        options={{title: 'إضافة منتج'}}
      />
      <Stack.Screen
        name="ProductEdit"
        component={ProductEditScreen}
        options={{title: 'تعديل منتج'}}
      />
      <Stack.Screen
        name="Inventory"
        component={InventoryScreen}
        options={{title: 'المخزون'}}
      />
      <Stack.Screen
        name="Zones"
        component={ZonesScreen}
        options={{title: 'المناطق'}}
      />
      <Stack.Screen
        name="Policies"
        component={PoliciesScreen}
        options={{title: 'السياسات'}}
      />
      <Stack.Screen
        name="Slots"
        component={SlotsScreen}
        options={{title: 'المواعيد'}}
      />
    </Stack.Navigator>
  );
};

