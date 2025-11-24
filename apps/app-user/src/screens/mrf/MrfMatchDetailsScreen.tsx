import React, { useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useMrfStore } from '../../store/mrfStore';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { ErrorView } from '../../components/common/ErrorView';
import { colors } from '../../../lib/tokens';


export const MrfMatchDetailsScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute();
  const { matchId } = route.params as { matchId: string };
  const { selectedMatch, matchesLoading, fetchMatchDetails, createClaim } =
    useMrfStore();

  useEffect(() => {
    fetchMatchDetails(matchId);
  }, [matchId, fetchMatchDetails]);

  const handleCreateClaim = () => {
    Alert.prompt('إنشاء مطالبة', 'هل تريد المطالبة بهذا العنصر؟', [
      { text: 'إلغاء', style: 'cancel' },
      {
        text: 'نعم',
        onPress: async () => {
          try {
            await createClaim(matchId, {});
            Alert.alert('نجح', 'تم إنشاء المطالبة بنجاح');
            navigation.goBack();
          } catch (error: any) {
            Alert.alert('خطأ', error.message || 'فشل إنشاء المطالبة');
          }
        },
      },
    ]);
  };

  const handleChat = () => {
    navigation.navigate('MrfChat', { matchId });
  };

  if (matchesLoading && !selectedMatch) {
    return <LoadingSpinner message="جاري التحميل..." />;
  }

  if (!selectedMatch) {
    return null;
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>التطابق</Text>
        {selectedMatch.confidence && (
          <Text style={styles.confidenceText}>
            نسبة التطابق: {Math.round(selectedMatch.confidence * 100)}%
          </Text>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>البلاغ المطابق</Text>
        <Text style={styles.matchTitle}>
          {selectedMatch.matchedReport.titleAr}
        </Text>
        <Text style={styles.matchDescription}>
          {selectedMatch.matchedReport.descriptionAr}
        </Text>
        {selectedMatch.matchedReport.location && (
          <Text style={styles.matchLocation}>
            {selectedMatch.matchedReport.location.city}
            {selectedMatch.matchedReport.location.region &&
              `, ${selectedMatch.matchedReport.location.region}`}
          </Text>
        )}
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.button, styles.claimButton]}
          onPress={handleCreateClaim}>
          <Text style={styles.buttonText}>المطالبة بالعنصر</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, styles.chatButton]}
          onPress={handleChat}>
          <Text style={styles.buttonText}>المحادثة</Text>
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
    padding: padding: spacing[4],
    marginBottom: 12,
  },
  sectionTitle: {
    ...typography.textVariants.subheadingMd,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: spacing[4],
    textAlign: 'right',
  },
  confidenceText: {
    ...typography.textVariants.bodyLg,
    fontWeight: 'bold',
    color: colors.primary.main,
    textAlign: 'right',
  },
  matchTitle: {
    ...typography.textVariants.bodyLg,
    fontWeight: '600',
    color: '#000',
    marginBottom: spacing[2],
    textAlign: 'right',
  },
  matchDescription: {
    ...typography.textVariants.bodyMd,
    color: colors.neutral.textSubtle,
    lineHeight: 22,
    marginBottom: spacing[2],
    textAlign: 'right',
  },
  matchLocation: {
    ...typography.textVariants.caption,
    color: colors.neutral.muted,
    textAlign: 'right',
  },
  actions: {
    padding: padding: spacing[4],
    paddingBottom: 32,
    gap: 12,
  },
  button: {
    padding: padding: spacing[4],
    borderRadius: 8,
    alignItems: 'center',
  },
  claimButton: {
    backgroundColor: colors.primary.main,
  },
  chatButton: {
    backgroundColor: colors.semantic.success,
  },
  buttonText: {
    color: '#fff',
    ...typography.textVariants.bodyLg,
    fontWeight: '600',
  },
});












