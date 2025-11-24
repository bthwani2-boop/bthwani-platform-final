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
    padding: padding: spacing[4],
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    ...typography.textVariants.headingMd,
    fontWeight: 'bold',
    marginBottom: spacing[8],
  },
  sosButton: {
    backgroundColor: colors.semantic.error,
    padding: padding: spacing[6],
    borderRadius: 8,
    alignItems: 'center',
  },
  sosButtonText: {
    color: '#fff',
    ...typography.textVariants.subheadingLg,
    fontWeight: 'bold',
  },
});










