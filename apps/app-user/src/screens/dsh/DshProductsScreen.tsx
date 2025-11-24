import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Image,
  RefreshControl,
  TextInput,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { ErrorView } from '../../components/common/ErrorView';
import { EmptyState } from '../../components/common/EmptyState';
import { colors } from '../../../lib/tokens';


export interface DshProduct {
  id: string;
  name: string;
  nameAr: string;
  description?: string;
  descriptionAr?: string;
  price: number;
  currency: string;
  imageUrl?: string;
  partnerId: string;
  partnerName: string;
  partnerNameAr: string;
  categoryCode?: string;
  available: boolean;
  stock?: number;
}

export const DshProductsScreen: React.FC = () => {
  const route = useRoute();
  const navigation = useNavigation<any>();
  const { categoryCode, partnerId } = route.params as {
    categoryCode?: string;
    partnerId?: string;
  };

  const [products, setProducts] = useState<DshProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchProducts();
  }, [categoryCode, partnerId]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      // TODO: Replace with actual API call
      // const response = await dshService.getProducts({categoryCode, partnerId});
      // setProducts(response);

      // Mock data for now
      const mockProducts: DshProduct[] = [
        {
          id: '1',
          name: 'Product 1',
          nameAr: 'منتج 1',
          descriptionAr: 'وصف المنتج',
          price: 25.99,
          currency: 'YER',
          partnerId: partnerId || 'partner-1',
          partnerName: 'Store Name',
          partnerNameAr: 'اسم المتجر',
          categoryCode: categoryCode,
          available: true,
          stock: 10,
        },
      ];
      setProducts(mockProducts);
    } catch (err: any) {
      setError(err.message || 'فشل تحميل المنتجات');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchProducts();
    setRefreshing(false);
  };

  const handleProductPress = (product: DshProduct) => {
    // Navigate to product details or add to cart
    // navigation.navigate('DshProductDetails', {productId: product.id});
  };

  const handleAddToCart = (product: DshProduct) => {
    // TODO: Add to cart
    // navigation.navigate('DshCart');
  };

  const filteredProducts = products.filter(
    product =>
      product.nameAr.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.name.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const renderProductItem = ({ item }: { item: DshProduct }) => (
    <TouchableOpacity
      style={styles.productCard}
      onPress={() => handleProductPress(item)}>
      {item.imageUrl ? (
        <Image source={{ uri: item.imageUrl }} style={styles.productImage} />
      ) : (
        <View style={styles.productImagePlaceholder}>
          <Text style={styles.productImageText}>صورة</Text>
        </View>
      )}
      <View style={styles.productInfo}>
        <Text style={styles.productName}>{item.nameAr}</Text>
        <Text style={styles.partnerName}>{item.partnerNameAr}</Text>
        <View style={styles.productFooter}>
          <Text style={styles.productPrice}>
            {item.price.toFixed(2)} {item.currency}
          </Text>
          {item.stock !== undefined && (
            <Text style={styles.stockText}>
              {item.stock > 0 ? `متوفر (${item.stock})` : 'غير متوفر'}
            </Text>
          )}
        </View>
        <TouchableOpacity
          style={[
            styles.addButton,
            (!item.available ||
              (item.stock !== undefined && item.stock === 0)) &&
              styles.addButtonDisabled,
          ]}
          onPress={() => handleAddToCart(item)}
          disabled={
            !item.available || (item.stock !== undefined && item.stock === 0)
          }>
          <Text style={styles.addButtonText}>إضافة للسلة</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  if (loading && products.length === 0) {
    return <LoadingSpinner message="جاري تحميل المنتجات..." />;
  }

  if (error && products.length === 0) {
    return <ErrorView message={error} onRetry={fetchProducts} />;
  }

  return (
    <View style={styles.container}>
      <View style={styles.searchSection}>
        <TextInput
          style={styles.searchInput}
          placeholder="ابحث عن منتج..."
          placeholderTextColor={colors.neutral.muted}
          value={searchQuery}
          onChangeText={setSearchQuery}
          textAlign="right"
        />
      </View>

      <FlatList
        data={filteredProducts}
        renderItem={renderProductItem}
        keyExtractor={item => item.id}
        numColumns={2}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        ListEmptyComponent={
          <EmptyState
            title="لا توجد منتجات"
            message={
              searchQuery
                ? 'لم يتم العثور على منتجات تطابق البحث'
                : 'لا توجد منتجات متاحة حالياً'
            }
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
  },
  listContainer: {
    padding: padding: spacing[2],
  },
  productCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: padding: spacing[1],
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  productImage: {
    width: '100%',
    height: 150,
    backgroundColor: colors.neutral.surface,
  },
  productImagePlaceholder: {
    width: '100%',
    height: 150,
    backgroundColor: colors.primary.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  productImageText: {
    ...typography.textVariants.bodyMd,
    color: colors.neutral.textSubtle,
  },
  productInfo: {
    padding: padding: spacing[3],
  },
  productName: {
    ...typography.textVariants.bodyMd,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
    textAlign: 'right',
  },
  partnerName: {
    ...typography.textVariants.caption,
    color: colors.neutral.textSubtle,
    marginBottom: spacing[2],
    textAlign: 'right',
  },
  productFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing[2],
  },
  productPrice: {
    ...typography.textVariants.bodyLg,
    fontWeight: 'bold',
    color: colors.primary.main,
  },
  stockText: {
    ...typography.textVariants.micro,
    color: colors.neutral.textSubtle,
  },
  addButton: {
    backgroundColor: colors.primary.main,
    padding: padding: spacing[2],
    borderRadius: 6,
    alignItems: 'center',
  },
  addButtonDisabled: {
    backgroundColor: colors.neutral.border,
    opacity: 0.6,
  },
  addButtonText: {
    color: '#fff',
    ...typography.textVariants.caption,
    fontWeight: '600',
  },
});












