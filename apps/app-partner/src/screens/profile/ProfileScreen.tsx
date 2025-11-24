import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '../../store/authStore';
import { colors } from '../../../lib/tokens';


export const ProfileScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<any>();
  const { user, logout } = useAuthStore();

  const handleLogout = async () => {
    await logout();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{t('profile.title')}</Text>
      {user && <Text style={styles.name}>{user.name || user.phoneNumber}</Text>}
      <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('Settings')}>
        <Text style={styles.menuText}>{t('profile.settings')}</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('BankAccounts')}>
        <Text style={styles.menuText}>{t('profile.bankAccounts')}</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('Documents')}>
        <Text style={styles.menuText}>{t('profile.documents')}</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.menuItem}
        onPress={() => navigation.navigate('Notifications')}
      >
        <Text style={styles.menuText}>{t('profile.notifications')}</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutText}>{t('profile.logout')}</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.neutral.background,
    padding: padding: spacing[4],
  },
  title: {
    ...typography.textVariants.headingMd,
    fontWeight: 'bold',
    marginBottom: spacing[4],
  },
  name: {
    ...typography.textVariants.subheadingMd,
    marginBottom: spacing[6],
  },
  menuItem: {
    backgroundColor: '#fff',
    padding: padding: spacing[4],
    marginBottom: spacing[2],
    borderRadius: 8,
  },
  menuText: {
    ...typography.textVariants.subheadingMd,
  },
  logoutButton: {
    backgroundColor: colors.semantic.error,
    padding: padding: spacing[4],
    borderRadius: 8,
    marginTop: 24,
    alignItems: 'center',
  },
  logoutText: {
    color: '#fff',
    ...typography.textVariants.subheadingMd,
    fontWeight: 'bold',
  },
});










