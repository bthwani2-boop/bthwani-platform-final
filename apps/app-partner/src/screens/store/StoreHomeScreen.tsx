import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { colors } from '../../../lib/tokens';


export const StoreHomeScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<any>();

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('Products')}>
        <Text style={styles.menuText}>{t('store.products')}</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('Inventory')}>
        <Text style={styles.menuText}>{t('store.inventory')}</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('Zones')}>
        <Text style={styles.menuText}>{t('store.zones')}</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('Policies')}>
        <Text style={styles.menuText}>{t('store.policies')}</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('Slots')}>
        <Text style={styles.menuText}>{t('store.slots')}</Text>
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
  menuItem: {
    backgroundColor: '#fff',
    padding: padding: spacing[4],
    marginBottom: spacing[2],
    borderRadius: 8,
  },
  menuText: {
    ...typography.textVariants.subheadingMd,
    fontWeight: 'bold',
  },
});










