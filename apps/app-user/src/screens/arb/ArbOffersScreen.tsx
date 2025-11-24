import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  RefreshControl,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useArbStore } from '../../store/arbStore';
import { ArbOffer } from '../../types/arb';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { ErrorView } from '../../components/common/ErrorView';
import { EmptyState } from '../../components/common/EmptyState';
import { colors } from '../../../lib/tokens';


export const ArbOffersScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { offers, offersLoading, offersError, fetchOffers } = useArbStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchOffers();
  }, [fetchOffers]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchOffers({ search: searchQuery });
    setRefreshing(false);
  };

  const handleSearch = () => {
    fetchOffers({ search: searchQuery });
  };

  const handleOfferPress = (offer: ArbOffer) => {
    navigation.navigate('ArbBookingDetails', { bookingId: '' }); // TODO: Navigate to offer details
  };

  const renderOffer = ({ item }: { item: ArbOffer }) => (
    <TouchableOpacity
      style={styles.offerCard}
      onPress={() => handleOfferPress(item)}>
      <View style={styles.offerInfo}>
        <Text style={styles.offerTitle} numberOfLines={2}>
          {item.titleAr}
        </Text>
        <Text style={styles.offerProvider}>{item.providerNameAr}</Text>
        <View style={styles.offerFooter}>
          <Text style={styles.offerPrice}>
            {item.price.toFixed(2)} {item.currency}
          </Text>
          <Text style={styles.offerDeposit}>
            عربون: {item.depositAmount.toFixed(2)} {item.currency}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  if (offersLoading && offers.length === 0) {
    return <LoadingSpinner message="جاري تحميل العروض..." />;
  }

  if (offersError && offers.length === 0) {
    return <ErrorView message={offersError} onRetry={() => fetchOffers()} />;
  }

  return (
    <View style={styles.container}>
      <View style={styles.searchSection}>
        <TextInput
          style={styles.searchInput}
          placeholder="ابحث في العروض..."
          placeholderTextColor={colors.neutral.muted}
          value={searchQuery}
          onChangeText={setSearchQuery}
          onSubmitEditing={handleSearch}
          returnKeyType="search"
          textAlign="right"
        />
      </View>

      {offers.length === 0 ? (
        <EmptyState title="لا توجد عروض" message="لا توجد عروض متاحة حالياً" />
      ) : (
        <FlatList
          data={offers}
          renderItem={renderOffer}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.neutral.background,
  },
  searchSection: {
    backgroundColor: '#fff',
    padding: padding: spacing[4],
    borderBottomWidth: 1,
    borderBottomColor: colors.neutral.surface,
  },
  searchInput: {
    borderWidth: 1,
    borderColor: colors.neutral.border,
    borderRadius: 8,
    padding: padding: spacing[3],
    ...typography.textVariants.bodyMd,
    backgroundColor: colors.neutral.backgroundAlt,
    textAlign: 'right',
  },
  listContainer: {
    padding: padding: spacing[4],
  },
  offerCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: padding: spacing[4],
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  offerInfo: {
    flex: 1,
  },
  offerTitle: {
    ...typography.textVariants.bodyLg,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
    textAlign: 'right',
  },
  offerProvider: {
    ...typography.textVariants.caption,
    color: colors.neutral.textSubtle,
    marginBottom: spacing[2],
    textAlign: 'right',
  },
  offerFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  offerPrice: {
    ...typography.textVariants.bodyLg,
    fontWeight: 'bold',
    color: colors.primary.main,
  },
  offerDeposit: {
    ...typography.textVariants.caption,
    color: colors.neutral.textSubtle,
  },
});












