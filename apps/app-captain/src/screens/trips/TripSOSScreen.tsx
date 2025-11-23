import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useRoute } from '@react-navigation/native';
import { amnService } from '../../services/amn/amnService';
import { colors } from '../../../lib/tokens';


export const TripSOSScreen: React.FC = () => {
  const route = useRoute<{ params: { tripId: string } }>();

  const handleSOS = async () => {
    try {
      await amnService.sendSOS(route.params.tripId);
    } catch (error) {
      console.error('Error sending SOS:', error);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>طلب مساعدة طارئة</Text>
      <TouchableOpacity style={styles.sosButton} onPress={handleSOS}>
        <Text style={styles.sosButtonText}>إرسال تنبيه طارئ</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 32,
  },
  sosButton: {
    backgroundColor: colors.semantic.error,
    padding: 24,
    borderRadius: 8,
    alignItems: 'center',
  },
  sosButtonText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
});










