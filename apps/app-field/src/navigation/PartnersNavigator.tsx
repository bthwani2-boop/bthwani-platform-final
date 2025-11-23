import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { PartnersStackParamList } from '../types';
import { PartnersListScreen } from '../screens/partners/PartnersListScreen';
import { PartnerIntakeScreen } from '../screens/partners/PartnerIntakeScreen';
import { PartnerDetailsScreen } from '../screens/partners/PartnerDetailsScreen';
import { PartnerKYCScreen } from '../screens/partners/PartnerKYCScreen';
import { PartnerDocumentsScreen } from '../screens/partners/PartnerDocumentsScreen';
import { PartnerStoreScreen } from '../screens/partners/PartnerStoreScreen';
import { PartnerApproveScreen } from '../screens/partners/PartnerApproveScreen';
import { colors } from '../../../lib/tokens';


const Stack = createNativeStackNavigator<PartnersStackParamList>();

export const PartnersNavigator: React.FC = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
        headerBackTitleVisible: false,
      }}
    >
      <Stack.Screen
        name="PartnersList"
        component={PartnersListScreen}
        options={{ title: 'قائمة الشركاء' }}
      />
      <Stack.Screen
        name="PartnerIntake"
        component={PartnerIntakeScreen}
        options={{ title: 'تسجيل شريك جديد' }}
      />
      <Stack.Screen
        name="PartnerDetails"
        component={PartnerDetailsScreen}
        options={{ title: 'تفاصيل الشريك' }}
      />
      <Stack.Screen
        name="PartnerKYC"
        component={PartnerKYCScreen}
        options={{ title: 'التحقق من الهوية' }}
      />
      <Stack.Screen
        name="PartnerDocuments"
        component={PartnerDocumentsScreen}
        options={{ title: 'المستندات' }}
      />
      <Stack.Screen
        name="PartnerStore"
        component={PartnerStoreScreen}
        options={{ title: 'المتجر' }}
      />
      <Stack.Screen
        name="PartnerApprove"
        component={PartnerApproveScreen}
        options={{ title: 'الموافقة على الشريك' }}
      />
    </Stack.Navigator>
  );
};










