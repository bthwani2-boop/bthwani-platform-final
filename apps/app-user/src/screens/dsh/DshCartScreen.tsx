import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Image,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import { colors } from '../../../lib/tokens';


export interface CartItem {
  id: string;
  productId: string;
  productName: string;
  productNameAr: string;
  imageUrl?: string;
  price: number;
  quantity: number;
  currency: string;
  partnerId: string;
  partnerNameAr: string;
}

export const DshCartScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);

  // TODO: Replace with actual cart store
  // const {cartItems, updateQuantity, removeItem, clearCart} = useCartStore();

  const handleUpdateQuantity = (itemId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      handleRemoveItem(itemId);
      return;
    }
    // TODO: Update quantity in store
    setCartItems(items =>
      items.map(item =>
        item.id === itemId ? { ...item, quantity: newQuantity } : item,
      ),
    );
  };

  const handleRemoveItem = (itemId: string) => {
    Alert.alert('إزالة المنتج', 'هل تريد إزالة هذا المنتج من السلة؟', [
      { text: 'إلغاء', style: 'cancel' },
      {
        text: 'إزالة',
        style: 'destructive',
        onPress: () => {
          // TODO: Remove from store
          setCartItems(items => items.filter(item => item.id !== itemId));
        },
      },
    ]);
  };

  const handleCheckout = async () => {
    if (cartItems.length === 0) {
      Alert.alert('خطأ', 'السلة فارغة');
      return;
    }

    setLoading(true);
    try {
      // TODO: Navigate to checkout with cart items
      // Get partner ID from first item
      const partnerId = cartItems[0]?.partnerId;
      if (partnerId) {
        navigation.navigate('DshQuote', {
          partnerId,
          items: cartItems.map(item => ({
            productId: item.productId,
            quantity: item.quantity,
          })),
        });
      }
    } catch (error: any) {
      Alert.alert('خطأ', error.message || 'فشل الانتقال للدفع');
    } finally {
      setLoading(false);
    }
  };

  const calculateSubtotal = (): number => {
    return cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  };

  const calculateTotal = (): number => {
    // TODO: Add delivery fee
    return calculateSubtotal();
  };

  const renderCartItem = (item: CartItem) => (
    <View key={item.id} style={styles.cartItem}>
      {item.imageUrl ? (
        <Image source={{ uri: item.imageUrl }} style={styles.itemImage} />
      ) : (
        <View style={styles.itemImagePlaceholder}>
          <Text style={styles.itemImageText}>صورة</Text>
        </View>
      )}
      <View style={styles.itemInfo}>
        <Text style={styles.itemName}>{item.productNameAr}</Text>
        <Text style={styles.partnerName}>{item.partnerNameAr}</Text>
        <Text style={styles.itemPrice}>
          {item.price.toFixed(2)} {item.currency}
        </Text>
        <View style={styles.quantityControls}>
          <TouchableOpacity
            style={styles.quantityButton}
            onPress={() => handleUpdateQuantity(item.id, item.quantity - 1)}>
            <Text style={styles.quantityButtonText}>-</Text>
          </TouchableOpacity>
          <Text style={styles.quantityText}>{item.quantity}</Text>
          <TouchableOpacity
            style={styles.quantityButton}
            onPress={() => handleUpdateQuantity(item.id, item.quantity + 1)}>
            <Text style={styles.quantityButtonText}>+</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.removeButton}
            onPress={() => handleRemoveItem(item.id)}>
            <Text style={styles.removeButtonText}>حذف</Text>
          </TouchableOpacity>
        </View>
      </View>
      <View style={styles.itemTotal}>
        <Text style={styles.itemTotalText}>
          {(item.price * item.quantity).toFixed(2)} {item.currency}
        </Text>
      </View>
    </View>
  );

  if (cartItems.length === 0) {
    return (
      <View style={styles.container}>
        <EmptyState title="السلة فارغة" message="أضف منتجات إلى السلة للبدء" />
        <TouchableOpacity
          style={styles.browseButton}
          onPress={() => navigation.navigate('DshCategories')}>
          <Text style={styles.browseButtonText}>تصفح المنتجات</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {cartItems.map(renderCartItem)}
      </ScrollView>

      <View style={styles.summary}>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>المجموع الفرعي:</Text>
          <Text style={styles.summaryValue}>
            {calculateSubtotal().toFixed(2)} {cartItems[0]?.currency || 'YER'}
          </Text>
        </View>
        <View style={[styles.summaryRow, styles.totalRow]}>
          <Text style={styles.totalLabel}>الإجمالي:</Text>
          <Text style={styles.totalValue}>
            {calculateTotal().toFixed(2)} {cartItems[0]?.currency || 'YER'}
          </Text>
        </View>
        <TouchableOpacity
          style={[
            styles.checkoutButton,
            loading && styles.checkoutButtonDisabled,
          ]}
          onPress={handleCheckout}
          disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.checkoutButtonText}>المتابعة للدفع</Text>
          )}
        </TouchableOpacity>
      </View>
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
  cartItem: {
    backgroundColor: '#fff',
    padding: padding: spacing[4],
    marginBottom: 12,
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 12,
    flexDirection: 'row',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  itemImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
    marginLeft: 12,
  },
  itemImagePlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 8,
    backgroundColor: colors.primary.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
  },
  itemImageText: {
    ...typography.textVariants.caption,
    color: colors.neutral.textSubtle,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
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
  itemPrice: {
    ...typography.textVariants.bodyMd,
    color: colors.primary.main,
    fontWeight: '600',
    marginBottom: spacing[2],
    textAlign: 'right',
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  quantityButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.neutral.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityButtonText: {
    ...typography.textVariants.subheadingMd,
    fontWeight: 'bold',
    color: '#000',
  },
  quantityText: {
    ...typography.textVariants.bodyLg,
    fontWeight: '600',
    color: '#000',
    minWidth: 30,
    textAlign: 'center',
  },
  removeButton: {
    marginRight: 'auto',
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  removeButtonText: {
    ...typography.textVariants.caption,
    color: colors.semantic.error,
  },
  itemTotal: {
    justifyContent: 'center',
    marginLeft: 12,
  },
  itemTotalText: {
    ...typography.textVariants.bodyLg,
    fontWeight: 'bold',
    color: '#000',
  },
  summary: {
    backgroundColor: '#fff',
    padding: padding: spacing[4],
    borderTopWidth: 1,
    borderTopColor: colors.neutral.surface,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing[2],
  },
  summaryLabel: {
    ...typography.textVariants.bodyMd,
    color: colors.neutral.textSubtle,
    textAlign: 'right',
  },
  summaryValue: {
    ...typography.textVariants.bodyMd,
    color: '#000',
    textAlign: 'right',
  },
  totalRow: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 2,
    borderTopColor: colors.primary.main,
  },
  totalLabel: {
    ...typography.textVariants.subheadingMd,
    fontWeight: 'bold',
    color: '#000',
  },
  totalValue: {
    ...typography.textVariants.subheadingMd,
    fontWeight: 'bold',
    color: colors.primary.main,
  },
  checkoutButton: {
    backgroundColor: colors.primary.main,
    padding: padding: spacing[4],
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 16,
  },
  checkoutButtonDisabled: {
    opacity: 0.6,
  },
  checkoutButtonText: {
    color: '#fff',
    ...typography.textVariants.bodyLg,
    fontWeight: '600',
  },
  browseButton: {
    backgroundColor: colors.primary.main,
    padding: padding: spacing[4],
    padding: padding: spacing[4],
    borderRadius: 8,
    alignItems: 'center',
  },
  browseButtonText: {
    color: '#fff',
    ...typography.textVariants.bodyLg,
    fontWeight: '600',
  },
});












