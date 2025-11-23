import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  FlatList,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { useAppStore } from '../../store/appStore';
import { Service, ServiceCode } from '../../types';
import { colors } from '../../../lib/tokens';


export const HomeScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<any>();
  const { services } = useAppStore();

  const handleServicePress = (serviceCode: ServiceCode) => {
    switch (serviceCode) {
      case 'DSH':
        navigation.navigate('Dsh', {
          screen: 'DshOrders',
        });
        break;
      case 'KNZ':
        navigation.navigate('Knz', {
          screen: 'KnzHome',
        });
        break;
      case 'AMN':
        navigation.navigate('Amn', {
          screen: 'AmnQuote',
        });
        break;
      case 'WLT':
        navigation.navigate('Main', {
          screen: 'Wallet',
        });
        break;
      case 'ARB':
        navigation.navigate('Arb', {
          screen: 'ArbOffers',
        });
        break;
      case 'KWD':
        navigation.navigate('Kwd', {
          screen: 'KwdSearch',
        });
        break;
      case 'MRF':
        navigation.navigate('Mrf', {
          screen: 'MrfReports',
        });
        break;
      case 'ESF':
        navigation.navigate('Esf', {
          screen: 'EsfRequest',
        });
        break;
      case 'SND':
        navigation.navigate('Snd', {
          screen: 'SndRequest',
        });
        break;
      default:
        break;
    }
  };

  const renderServiceCard = ({ item }: { item: Service }) => {
    if (!item.enabled) {
      return null;
    }

    return (
      <TouchableOpacity
        style={styles.serviceCard}
        onPress={() => handleServicePress(item.code)}>
        <View style={styles.serviceIcon} />
        <Text style={styles.serviceName}>{item.nameAr}</Text>
        <Text style={styles.serviceCode}>{item.code}</Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <Text style={styles.welcomeText}>مرحباً بك في بثواني</Text>
          <Text style={styles.subtitle}>{t('home.services')}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('home.quickActions')}</Text>
          <FlatList
            data={services}
            renderItem={renderServiceCard}
            keyExtractor={item => item.code}
            numColumns={2}
            scrollEnabled={false}
            contentContainerStyle={styles.servicesGrid}
          />
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.neutral.background,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    padding: 24,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: colors.neutral.surface,
  },
  welcomeText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 4,
    textAlign: 'right',
  },
  subtitle: {
    fontSize: 16,
    color: colors.neutral.textSubtle,
    textAlign: 'right',
  },
  section: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
    marginBottom: 16,
    textAlign: 'right',
  },
  servicesGrid: {
    gap: 12,
  },
  serviceCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    margin: 6,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  serviceIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primary.main,
    marginBottom: 8,
  },
  serviceName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
    textAlign: 'center',
  },
  serviceCode: {
    fontSize: 12,
    color: colors.neutral.textSubtle,
    textAlign: 'center',
  },
});












