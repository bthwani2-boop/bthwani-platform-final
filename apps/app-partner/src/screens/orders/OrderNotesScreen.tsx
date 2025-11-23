import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../../../lib/tokens';


export const OrderNotesScreen: React.FC = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>ملاحظات الطلب</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
  },
});










