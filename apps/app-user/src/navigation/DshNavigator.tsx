import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { DshStackParamList } from '../types';
import { DshOrdersScreen } from '../screens/dsh/DshOrdersScreen';
import { DshOrderDetailsScreen } from '../screens/dsh/DshOrderDetailsScreen';
import { DshCheckoutScreen } from '../screens/dsh/DshCheckoutScreen';
import { DshTrackingScreen } from '../screens/dsh/DshTrackingScreen';
import { DshChatScreen } from '../screens/dsh/DshChatScreen';
import { DshQuoteScreen } from '../screens/dsh/DshQuoteScreen';
import { DshTimelineScreen } from '../screens/dsh/DshTimelineScreen';
import { DshNotesScreen } from '../screens/dsh/DshNotesScreen';
import { DshReceiptScreen } from '../screens/dsh/DshReceiptScreen';
import { DshFeedbackScreen } from '../screens/dsh/DshFeedbackScreen';
import { DshPodScreen } from '../screens/dsh/DshPodScreen';
import { DshPickupCloseScreen } from '../screens/dsh/DshPickupCloseScreen';
import { DshOrderUpdateScreen } from '../screens/dsh/DshOrderUpdateScreen';
import { DshReorderScreen } from '../screens/dsh/DshReorderScreen';
import { DshCategoriesScreen } from '../screens/dsh/DshCategoriesScreen';
import { DshProductsScreen } from '../screens/dsh/DshProductsScreen';
import { DshPartnerDetailsScreen } from '../screens/dsh/DshPartnerDetailsScreen';
import { DshCartScreen } from '../screens/dsh/DshCartScreen';
import { DshPaymentScreen } from '../screens/dsh/DshPaymentScreen';
import { DshEtaScreen } from '../screens/dsh/DshEtaScreen';
import { DshStoresListScreen } from '../screens/dsh/DshStoresListScreen';
import { DshQuickOrderScreen } from '../screens/dsh/DshQuickOrderScreen';


const Stack = createNativeStackNavigator<DshStackParamList>();

export const DshNavigator: React.FC = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
        headerBackTitle: 'رجوع',
        animation: 'slide_from_right',
      }}>
      <Stack.Screen
        name="DshHome"
        component={DshOrdersScreen}
        options={{ title: 'التسوق والتوصيل' }}
      />
      <Stack.Screen
        name="DshStoresList"
        component={DshStoresListScreen}
        options={{ title: 'المتاجر' }}
      />
      <Stack.Screen
        name="DshQuickOrder"
        component={DshQuickOrderScreen}
        options={{ title: 'طلب سريع' }}
      />
      <Stack.Screen
        name="DshOrders"
        component={DshOrdersScreen}
        options={{ title: 'طلباتي' }}
      />
      <Stack.Screen
        name="DshOrderDetails"
        component={DshOrderDetailsScreen}
        options={{ title: 'تفاصيل الطلب' }}
      />
      <Stack.Screen
        name="DshCheckout"
        component={DshCheckoutScreen}
        options={{ title: 'إتمام الطلب' }}
      />
      <Stack.Screen
        name="DshTracking"
        component={DshTrackingScreen}
        options={{ title: 'تتبع الطلب' }}
      />
      <Stack.Screen
        name="DshChat"
        component={DshChatScreen}
        options={{ title: 'دردشة الطلب' }}
      />
      <Stack.Screen
        name="DshQuote"
        component={DshQuoteScreen}
        options={{ title: 'تسعير مبدئي' }}
      />
      <Stack.Screen
        name="DshTimeline"
        component={DshTimelineScreen}
        options={{ title: 'الخط الزمني' }}
      />
      <Stack.Screen
        name="DshNotes"
        component={DshNotesScreen}
        options={{ title: 'ملاحظات الطلب' }}
      />
      <Stack.Screen
        name="DshReceipt"
        component={DshReceiptScreen}
        options={{ title: 'فاتورة الطلب' }}
      />
      <Stack.Screen
        name="DshFeedback"
        component={DshFeedbackScreen}
        options={{ title: 'تقييم الطلب' }}
      />
      <Stack.Screen
        name="DshPod"
        component={DshPodScreen}
        options={{ title: 'إثبات التسليم' }}
      />
      <Stack.Screen
        name="DshPickupClose"
        component={DshPickupCloseScreen}
        options={{ title: 'إقفال الاستلام' }}
      />
      <Stack.Screen
        name="DshOrderUpdate"
        component={DshOrderUpdateScreen}
        options={{ title: 'تعديل الطلب' }}
      />
      <Stack.Screen
        name="DshReorder"
        component={DshReorderScreen}
        options={{ title: 'إعادة الطلب' }}
      />
      <Stack.Screen
        name="DshCategories"
        component={DshCategoriesScreen}
        options={{ title: 'الفئات' }}
      />
      <Stack.Screen
        name="DshProducts"
        component={DshProductsScreen}
        options={{ title: 'المنتجات' }}
      />
      <Stack.Screen
        name="DshPartnerDetails"
        component={DshPartnerDetailsScreen}
        options={{ title: 'تفاصيل المتجر' }}
      />
      <Stack.Screen
        name="DshCart"
        component={DshCartScreen}
        options={{ title: 'السلة' }}
      />
      <Stack.Screen
        name="DshPayment"
        component={DshPaymentScreen}
        options={{ title: 'الدفع' }}
      />
      <Stack.Screen
        name="DshEta"
        component={DshEtaScreen}
        options={{ title: 'الوقت المتوقع' }}
      />
    </Stack.Navigator>
  );
};












