import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { tokens } from '../../lib/tokens';
import { Button } from '../../components/ui/Button';
import { colors } from '../../../lib/tokens';


const { width } = Dimensions.get('window');

const onboardingData = [
  {
    title: 'مرحباً بك في BThwani',
    description: 'منصة شاملة لجميع احتياجاتك اليومية',
    icon: '🛒',
  },
  {
    title: 'تسوق وتوصيل',
    description: 'اطلب من أفضل المتاجر واحصل على توصيل سريع',
    icon: '🚚',
  },
  {
    title: 'نقل آمن',
    description: 'رحلات آمنة ومريحة مع خدمة أماني',
    icon: '🚕',
  },
  {
    title: 'خدمات متنوعة',
    description: 'من السوق إلى الوظائف إلى التبرع بالدم',
    icon: '🌟',
  },
];

export const OnboardingScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const [currentPage, setCurrentPage] = useState(0);
  const scrollViewRef = useRef<ScrollView>(null);

  const handleNext = () => {
    if (currentPage < onboardingData.length - 1) {
      const nextPage = currentPage + 1;
      setCurrentPage(nextPage);
      scrollViewRef.current?.scrollTo({
        x: nextPage * width,
        animated: true,
      });
    } else {
      handleFinish();
    }
  };

  const handleSkip = () => {
    handleFinish();
  };

  const handleFinish = async () => {
    await AsyncStorage.setItem('hasSeenOnboarding', 'true');
    navigation.replace('Auth');
  };

  return (
    <View style={styles.container}>
      <ScrollView
        ref={scrollViewRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={event => {
          const page = Math.round(event.nativeEvent.contentOffset.x / width);
          setCurrentPage(page);
        }}>
        {onboardingData.map((item, index) => (
          <View key={index} style={[styles.page, { width }]}>
            <Text style={styles.icon}>{item.icon}</Text>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.description}>{item.description}</Text>
          </View>
        ))}
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.pagination}>
          {onboardingData.map((_, index) => (
            <View
              key={index}
              style={[styles.dot, currentPage === index && styles.dotActive]}
            />
          ))}
        </View>

        <View style={styles.buttons}>
          {currentPage < onboardingData.length - 1 && (
            <Button
              variant="ghost"
              onPress={handleSkip}
              style={styles.skipButton}
            >
              تخطي
            </Button>
          )}
          <Button
            variant="primary"
            onPress={handleNext}
            style={styles.nextButton}
          >
              {currentPage === onboardingData.length - 1 ? 'ابدأ' : 'التالي'}
          </Button>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: tokens.colors.background.primary,
  },
  page: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: tokens.spacing[8],
  },
  icon: {
    fontSize: tokens.typography.fontSizes['5xl'],
    marginBottom: tokens.spacing[8],
  },
  title: {
    fontSize: tokens.typography.fontSizes['3xl'],
    fontWeight: tokens.typography.fontWeights.bold,
    color: tokens.colors.text.primary,
    marginBottom: tokens.spacing[4],
    textAlign: 'center',
    fontFamily: tokens.typography.fontFamilies.arabic[0],
  },
  description: {
    fontSize: tokens.typography.fontSizes.base,
    color: tokens.colors.text.secondary,
    textAlign: 'center',
    lineHeight: tokens.typography.lineHeights.normal,
    paddingHorizontal: tokens.spacing[8],
    fontFamily: tokens.typography.fontFamilies.arabic[0],
  },
  footer: {
    padding: tokens.spacing[6],
    paddingBottom: tokens.spacing[12],
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: tokens.spacing[6],
    gap: tokens.spacing[2],
  },
  dot: {
    width: tokens.spacing[2],
    height: tokens.spacing[2],
    borderRadius: tokens.borderRadius.sm,
    backgroundColor: tokens.colors.neutral[300],
  },
  dotActive: {
    backgroundColor: tokens.colors.primary.main,
    width: tokens.spacing[6],
  },
  buttons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  skipButton: {
    padding: tokens.spacing[3],
  },
  nextButton: {
    minWidth: tokens.spacing[16],
  },
});












