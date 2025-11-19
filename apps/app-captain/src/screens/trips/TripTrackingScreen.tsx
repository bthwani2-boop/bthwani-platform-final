import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export const TripTrackingScreen: React.FC = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>تتبع الرحلة</Text>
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
