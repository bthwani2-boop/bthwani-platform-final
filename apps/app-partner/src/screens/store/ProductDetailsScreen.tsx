import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../../../lib/tokens';


export const ProductDetailsScreen: React.FC = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>تفاصيل المنتج</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: padding: spacing[4],
  },
  title: {
    ...typography.textVariants.headingMd,
    fontWeight: 'bold',
  },
});










