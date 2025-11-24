import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Image,
  RefreshControl,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useDshStore } from '../../store/dshStore';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { ErrorView } from '../../components/common/ErrorView';
import { EmptyState } from '../../components/common/EmptyState';
import { colors } from '../../../lib/tokens';


export interface DshCategory {
  id: string;
  code: string;
  nameAr: string;
  nameEn: string;
  descriptionAr?: string;
  iconUrl?: string;
  imageUrl?: string;
  isFeatured: boolean;
  status: 'active' | 'inactive' | 'archived';
}

export const DshCategoriesScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const [categories, setCategories] = useState<DshCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      setError(null);
      // TODO: Replace with actual API call
      // const response = await dshService.getCategories();
      // setCategories(response);

      // Mock data for now
      const mockCategories: DshCategory[] = [
        {
          id: '1',
          code: 'dsh_restaurants',
          nameAr: 'مطاعم',
          nameEn: 'Restaurants',
          descriptionAr: 'مطاعم ومقاهي',
          isFeatured: true,
          status: 'active',
        },
        {
          id: '2',
          code: 'dsh_supermarkets',
          nameAr: 'سوبرماركت',
          nameEn: 'Supermarkets',
          descriptionAr: 'بقالات وسوبرماركت',
          isFeatured: true,
          status: 'active',
        },
        {
          id: '3',
          code: 'dsh_fruits_veggies',
          nameAr: 'خضار وفواكه',
          nameEn: 'Fruits & Vegetables',
          descriptionAr: 'خضار وفواكه طازجة',
          isFeatured: false,
          status: 'active',
        },
        {
          id: '4',
          code: 'dsh_fashion',
          nameAr: 'أناقتي',
          nameEn: 'Fashion',
          descriptionAr: 'أزياء وملابس',
          isFeatured: false,
          status: 'active',
        },
        {
          id: '5',
          code: 'dsh_sweets_cafes',
          nameAr: 'حلا',
          nameEn: 'Sweets & Cafes',
          descriptionAr: 'حلويات ومقاهي',
          isFeatured: false,
          status: 'active',
        },
        {
          id: '6',
          code: 'dsh_global_stores',
          nameAr: 'متاجر عالمية',
          nameEn: 'Global Stores',
          descriptionAr: 'متاجر عالمية',
          isFeatured: false,
          status: 'active',
        },
        {
          id: '7',
          code: 'dsh_quick_task',
          nameAr: 'طلبات فورية',
          nameEn: 'Quick Tasks',
          descriptionAr: 'مهام سريعة وطلبات فورية',
          isFeatured: false,
          status: 'active',
        },
      ];
      setCategories(mockCategories);
    } catch (err: any) {
      setError(err.message || 'فشل تحميل الفئات');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchCategories();
    setRefreshing(false);
  };

  const handleCategoryPress = (category: DshCategory) => {
    // Navigate to products browser for this category
    navigation.navigate('DshProducts', { categoryCode: category.code });
  };

  const renderCategoryItem = ({ item }: { item: DshCategory }) => (
    <TouchableOpacity
      style={styles.categoryCard}
      onPress={() => handleCategoryPress(item)}>
      {item.imageUrl ? (
        <Image source={{ uri: item.imageUrl }} style={styles.categoryImage} />
      ) : (
        <View style={styles.categoryIcon}>
          <Text style={styles.categoryIconText}>{item.nameAr.charAt(0)}</Text>
        </View>
      )}
      <View style={styles.categoryInfo}>
        <Text style={styles.categoryName}>{item.nameAr}</Text>
        {item.descriptionAr && (
          <Text style={styles.categoryDescription}>{item.descriptionAr}</Text>
        )}
      </View>
      {item.isFeatured && (
        <View style={styles.featuredBadge}>
          <Text style={styles.featuredText}>مميز</Text>
        </View>
      )}
    </TouchableOpacity>
  );

  if (loading && categories.length === 0) {
    return <LoadingSpinner message="جاري تحميل الفئات..." />;
  }

  if (error && categories.length === 0) {
    return <ErrorView message={error} onRetry={fetchCategories} />;
  }

  const featuredCategories = categories.filter(c => c.isFeatured);
  const regularCategories = categories.filter(c => !c.isFeatured);

  return (
    <View style={styles.container}>
      <FlatList
        data={categories}
        renderItem={renderCategoryItem}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        ListHeaderComponent={
          featuredCategories.length > 0 ? (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>الفئات المميزة</Text>
              <FlatList
                data={featuredCategories}
                renderItem={renderCategoryItem}
                keyExtractor={item => item.id}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.horizontalList}
              />
            </View>
          ) : null
        }
        ListEmptyComponent={
          <EmptyState
            title="لا توجد فئات"
            message="لا توجد فئات متاحة حالياً"
          />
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
  section: {
    marginBottom: spacing[6],
  },
  sectionTitle: {
    ...typography.textVariants.subheadingMd,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 12,
    textAlign: 'right',
  },
  horizontalList: {
    paddingRight: 0,
  },
  categoryCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: padding: spacing[4],
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  categoryImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginLeft: 12,
  },
  categoryIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.primary.main,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
  },
  categoryIconText: {
    ...typography.textVariants.headingMd,
    fontWeight: 'bold',
    color: '#fff',
  },
  categoryInfo: {
    flex: 1,
  },
  categoryName: {
    ...typography.textVariants.bodyLg,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
    textAlign: 'right',
  },
  categoryDescription: {
    ...typography.textVariants.caption,
    color: colors.neutral.textSubtle,
    textAlign: 'right',
  },
  featuredBadge: {
    backgroundColor: colors.accent.gold,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  featuredText: {
    ...typography.textVariants.micro,
    fontWeight: '600',
    color: '#000',
  },
});












