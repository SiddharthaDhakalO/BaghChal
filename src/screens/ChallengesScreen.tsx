import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import UserService from '../services/UserService';
import { ChallengeState } from '../game-logic/types';
import { CHALLENGE_TEMPLATES } from '../data/challenges';
import { Theme } from '../theme';

interface ChallengesScreenProps {
  onBack: () => void;
}

const ChallengesScreen: React.FC<ChallengesScreenProps> = ({ onBack }) => {
  const [challenges, setChallenges] = useState<ChallengeState[]>([]);
  const [loading, setLoading] = useState(true);
  const [timeRemaining, setTimeRemaining] = useState('');

  useEffect(() => {
    load();
    const interval = setInterval(updateTimer, 60000); // update every min
    return () => clearInterval(interval);
  }, []);

  const load = async () => {
    const data = await UserService.getDailyChallenges();
    setChallenges(data);
    updateTimer(data[0]?.expiresAt);
    setLoading(false);
  };

  const updateTimer = (expiry?: number) => {
    const end = expiry || (challenges[0]?.expiresAt);
    if (!end) return;
    
    const now = Date.now();
    const diff = end - now;
    
    if (diff <= 0) {
      setTimeRemaining('00:00');
      // Ideally trigger reload here
    } else {
      const hours = Math.floor(diff / (1000 * 60 * 60));
      const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      setTimeRemaining(`${hours}h ${mins}m`);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} hitSlop={12} style={styles.backButton}>
          <Text style={styles.headerAction}>‹ Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Daily Challenges</Text>
        <View style={styles.headerRight} />
      </View>

      <View style={styles.timerContainer}>
        <MaterialCommunityIcons name="clock-outline" size={Theme.typography.iconSize} color={Theme.colors.textSecondary} />
        <Text style={styles.timerText}>Refreshes in {timeRemaining}</Text>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={Theme.colors.accent} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.list}>
          {challenges.map((state, index) => {
            const template = CHALLENGE_TEMPLATES.find(t => t.id === state.id);
            if (!template) return null;
            
            const progressPercent = Math.min(100, Math.max(0, (state.progress / template.targetValue) * 100));
            const isCompleted = state.completed;

            return (
              <View key={`${state.id}-${index}`} style={[styles.card, isCompleted && styles.cardCompleted]}>
                <View style={styles.cardHeader}>
                  <Text style={[styles.difficultyText, styles[`diff${template.difficulty}` as keyof typeof styles]]}>
                    {template.difficulty}
                  </Text>
                  <View style={styles.rewardBadge}>
                    <Text style={styles.rewardText}>+{template.xpReward} XP</Text>
                  </View>
                </View>
                
                <Text style={styles.challengeTitle}>{template.title}</Text>
                <Text style={styles.challengeDesc}>{template.description}</Text>
                
                {isCompleted ? (
                  <View style={styles.completedBadge}>
                    <MaterialCommunityIcons name="check-circle" size={16} color={Theme.colors.background} />
                    <Text style={styles.completedText}>Completed</Text>
                  </View>
                ) : (
                  <View style={styles.progressSection}>
                    <View style={styles.progressBarBg}>
                      <View style={[styles.progressBarFill, { width: `${progressPercent}%` }]} />
                    </View>
                    <Text style={styles.progressText}>
                      {state.progress} / {template.targetValue}
                    </Text>
                  </View>
                )}
              </View>
            );
          })}
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: { width: 60 },
  headerAction: { color: Theme.colors.textPrimary, fontSize: 16 },
  title: { fontSize: Theme.typography.typeScale.screenTitle.fontSize, fontWeight: Theme.typography.typeScale.screenTitle.fontWeight, color: Theme.colors.textPrimary },
  headerRight: { width: 60 },
  timerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    backgroundColor: 'rgba(216, 98, 43, 0.08)',
  },
  timerText: {
    color: Theme.colors.accent,
    marginLeft: 8,
    fontWeight: '600',
  },
  list: {
    padding: 16,
    gap: 16,
  },
  card: {
    backgroundColor: Theme.colors.surfaceCard,
    borderColor: Theme.colors.surfaceCardBorder,
    borderWidth: Theme.cards.borderWidth,
    borderRadius: Theme.cards.borderRadius,
    padding: 16,
  },
  cardCompleted: {
    borderColor: Theme.colors.accent,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  difficultyText: {
    fontWeight: 'bold',
    fontSize: 12,
    textTransform: 'uppercase',
  },
  diffEasy: { color: Theme.colors.difficulty.easy },
  diffMedium: { color: Theme.colors.difficulty.medium },
  diffHard: { color: Theme.colors.difficulty.hard },
  rewardBadge: {
    backgroundColor: 'rgba(216, 98, 43, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  rewardText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: Theme.colors.accent,
  },
  challengeTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Theme.colors.textPrimary,
    marginBottom: 4,
  },
  challengeDesc: {
    fontSize: 14,
    color: Theme.colors.textSecondary,
    marginBottom: 16,
  },
  progressSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  progressBarBg: {
    flex: 1,
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 4,
    marginRight: 12,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: Theme.colors.accent,
    borderRadius: 4,
  },
  progressText: {
    color: Theme.colors.textSecondary,
    fontSize: 13,
    fontWeight: 'bold',
  },
  completedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Theme.colors.accent,
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 6,
  },
  completedText: {
    color: Theme.colors.background,
    fontWeight: 'bold',
    fontSize: 13,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  }
});

export default ChallengesScreen;
