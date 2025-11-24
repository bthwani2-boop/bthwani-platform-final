import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Linking,
} from 'react-native';
import { colors } from '../../../lib/tokens';
import { typography } from '../../../lib/tokens';

export const SupportScreen: React.FC = () => {
  const handleContact = (method: string, value: string) => {
    if (method === 'phone') {
      Linking.openURL(`tel:${value}`);
    } else if (method === 'email') {
      Linking.openURL(`mailto:${value}`);
    } else if (method === 'whatsapp') {
      Linking.openURL(`https://wa.me/${value}`);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>اتصل بنا</Text>

        <TouchableOpacity
          style={styles.contactItem}
          onPress={() => handleContact('phone', '+967123456789')}>
          <Text style={styles.contactIcon}>📞</Text>
          <View style={styles.contactInfo}>
            <Text style={styles.contactLabel}>الهاتف</Text>
            <Text style={styles.contactValue}>+967 123 456 789</Text>
          </View>
          <Text style={styles.contactArrow}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.contactItem}
          onPress={() => handleContact('whatsapp', '967123456789')}>
          <Text style={styles.contactIcon}>💬</Text>
          <View style={styles.contactInfo}>
            <Text style={styles.contactLabel}>واتساب</Text>
            <Text style={styles.contactValue}>+967 123 456 789</Text>
          </View>
          <Text style={styles.contactArrow}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.contactItem}
          onPress={() => handleContact('email', 'support@bthwani.com')}>
          <Text style={styles.contactIcon}>✉️</Text>
          <View style={styles.contactInfo}>
            <Text style={styles.contactLabel}>البريد الإلكتروني</Text>
            <Text style={styles.contactValue}>support@bthwani.com</Text>
          </View>
          <Text style={styles.contactArrow}>›</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>الأسئلة الشائعة</Text>

        <TouchableOpacity style={styles.faqItem}>
          <Text style={styles.faqQuestion}>كيف يمكنني إلغاء طلب؟</Text>
          <Text style={styles.faqArrow}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.faqItem}>
          <Text style={styles.faqQuestion}>كيف يمكنني استرداد المبلغ؟</Text>
          <Text style={styles.faqArrow}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.faqItem}>
          <Text style={styles.faqQuestion}>كيف يمكنني تغيير العنوان؟</Text>
          <Text style={styles.faqArrow}>›</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.neutral.background,
  },
  section: {
    backgroundColor: '#fff',
    marginTop: 16,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.neutral.surface,
  },
  sectionTitle: {
    ...typography.textVariants.subheadingMd,
    fontWeight: 'bold',
    color: '#000',
    padding: padding: spacing[4],
    paddingBottom: 8,
    textAlign: 'right',
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: padding: spacing[4],
    borderBottomWidth: 1,
    borderBottomColor: colors.neutral.background,
  },
  contactIcon: {
    ...typography.textVariants.displayLg,
    marginLeft: 12,
  },
  contactInfo: {
    flex: 1,
  },
  contactLabel: {
    ...typography.textVariants.bodyMd,
    color: colors.neutral.textSubtle,
    marginBottom: 4,
    textAlign: 'right',
  },
  contactValue: {
    ...typography.textVariants.bodyLg,
    color: '#000',
    fontWeight: '600',
    textAlign: 'right',
  },
  contactArrow: {
    ...typography.textVariants.headingMd,
    color: colors.neutral.muted,
  },
  faqItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: padding: spacing[4],
    borderBottomWidth: 1,
    borderBottomColor: colors.neutral.background,
  },
  faqQuestion: {
    ...typography.textVariants.bodyLg,
    color: '#000',
    flex: 1,
    textAlign: 'right',
  },
  faqArrow: {
    ...typography.textVariants.headingMd,
    color: colors.neutral.muted,
    marginLeft: 12,
  },
});












