import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Switch,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { colors } from '../../../lib/tokens';


export const SettingsScreen: React.FC = () => {
  const { t, i18n } = useTranslation();
  const navigation = useNavigation();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [locationEnabled, setLocationEnabled] = useState(true);

  const handleLanguageChange = () => {
    const newLang = i18n.language === 'ar' ? 'en' : 'ar';
    i18n.changeLanguage(newLang);
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>الإعدادات العامة</Text>

        <View style={styles.settingItem}>
          <Text style={styles.settingLabel}>اللغة</Text>
          <TouchableOpacity
            style={styles.settingValue}
            onPress={handleLanguageChange}>
            <Text style={styles.settingValueText}>
              {i18n.language === 'ar' ? 'العربية' : 'English'}
            </Text>
            <Text style={styles.settingArrow}>›</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.settingItem}>
          <Text style={styles.settingLabel}>الإشعارات</Text>
          <Switch
            value={notificationsEnabled}
            onValueChange={setNotificationsEnabled}
            trackColor={{ false: colors.neutral.border, true: colors.primary.main }}
          />
        </View>

        <View style={styles.settingItem}>
          <Text style={styles.settingLabel}>الموقع</Text>
          <Switch
            value={locationEnabled}
            onValueChange={setLocationEnabled}
            trackColor={{ false: colors.neutral.border, true: colors.primary.main }}
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>الحساب</Text>

        <TouchableOpacity
          style={styles.settingItem}
          onPress={() => navigation.navigate('ProfileMain' as never)}>
          <Text style={styles.settingLabel}>الملف الشخصي</Text>
          <Text style={styles.settingArrow}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.settingItem}
          onPress={() => navigation.navigate('Addresses' as never)}>
          <Text style={styles.settingLabel}>العناوين</Text>
          <Text style={styles.settingArrow}>›</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>المساعدة</Text>

        <TouchableOpacity
          style={styles.settingItem}
          onPress={() => navigation.navigate('Support' as never)}>
          <Text style={styles.settingLabel}>الدعم والمساعدة</Text>
          <Text style={styles.settingArrow}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingItem}>
          <Text style={styles.settingLabel}>سياسة الخصوصية</Text>
          <Text style={styles.settingArrow}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingItem}>
          <Text style={styles.settingLabel}>شروط الاستخدام</Text>
          <Text style={styles.settingArrow}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingItem}>
          <Text style={styles.settingLabel}>حول التطبيق</Text>
          <Text style={styles.settingValueText}>الإصدار 1.0.0</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.neutral.background,
  },
  section: {
    backgroundColor: '#fff',
    marginTop: 16,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.neutral.surface,
  },
  sectionTitle: {
    ...typography.textVariants.bodyMd,
    fontWeight: '600',
    color: colors.neutral.textSubtle,
    padding: padding: spacing[4],
    paddingBottom: 8,
    textAlign: 'right',
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: padding: spacing[4],
    borderBottomWidth: 1,
    borderBottomColor: colors.neutral.background,
  },
  settingLabel: {
    ...typography.textVariants.bodyLg,
    color: '#000',
    textAlign: 'right',
  },
  settingValue: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  settingValueText: {
    ...typography.textVariants.bodyMd,
    color: colors.neutral.textSubtle,
  },
  settingArrow: {
    ...typography.textVariants.headingMd,
    color: colors.neutral.muted,
  },
});












