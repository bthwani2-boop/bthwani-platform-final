import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { KnzStackParamList } from '../../types';
import { useKnzStore } from '../../store/knzStore';
import { KnzCategory } from '../../types/knz';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { ErrorView } from '../../components/common/ErrorView';
import { EmptyState } from '../../components/common/EmptyState';
import { colors } from '../../../lib/tokens';


type NavigationProp = NativeStackNavigationProp<
  KnzStackParamList,
  'KnzCategories'
>;

export const KnzCategoriesScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const { categories, categoriesLoading, fetchCategories } = useKnzStore();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchCategories();
    setRefreshing(false);
  };

  const handleCategoryPress = (category: KnzCategory) => {
    navigation.navigate('KnzSearch', undefined);
    // TODO: Filter by category
  };

  const renderCategoryItem = ({ item }: { item: KnzCategory }) => (
    <TouchableOpacity
      style={styles.categoryCard}
      onPress={() => handleCategoryPress(item)}>
      {item.iconUrl ? (
        <View style={styles.categoryIcon}>
          <Text>Icon</Text>
        </View>
      ) : (
        <View style={styles.categoryIconPlaceholder}>
          <Text style={styles.categoryIconText}>{item.nameAr.charAt(0)}</Text>
        </View>
      )}
      <Text style={styles.categoryName}>{item.nameAr}</Text>
      {item.descriptionAr && (
        <Text style={styles.categoryDescription} numberOfLines={2}>
          {item.descriptionAr}
        </Text>
      )}
    </TouchableOpacity>
  );

  if (categoriesLoading && categories.length === 0) {
    return <LoadingSpinner message="جاري تحميل الفئات..." />;
  }

  if (categories.length === 0) {
    return (
      <View style={styles.container}>
        <EmptyState title="لا توجد فئات" message="لا توجد فئات متاحة حالياً" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={categories}
        renderItem={renderCategoryItem}
        keyExtractor={item => item.id}
        numColumns={2}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.neutral.background,
  },
  listContainer: {
    padding: padding: spacing[4],
  },
  categoryCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: padding: spacing[4],
    margin: 6,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  categoryIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.neutral.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  categoryIconPlaceholder: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.primary.main,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  categoryIconText: {
    ...typography.textVariants.headingMd,
    fontWeight: 'bold',
    color: '#fff',
  },
  categoryName: {
    ...typography.textVariants.bodyMd,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
    textAlign: 'center',
  },
  categoryDescription: {
    ...typography.textVariants.caption,
    color: colors.neutral.textSubtle,
    textAlign: 'center',
  },
});












