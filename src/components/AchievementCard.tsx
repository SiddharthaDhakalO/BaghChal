import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Achievement, AchievementState } from '../game-logic/types';
import { Theme } from '../theme';

interface AchievementCardProps {
  achievement: Achievement;
  state: AchievementState;
}

export const AchievementCard: React.FC<AchievementCardProps> = ({ achievement, state }) => {
  const isUnlocked = state.unlocked;
  const progressPercent = Math.min(100, Math.max(0, (state.progress / achievement.requirement) * 100));

  return (
    <View style={[styles.container, !isUnlocked && styles.lockedContainer]}>
      <View style={styles.iconContainer}>
        <Text style={styles.icon}>{achievement.icon}</Text>
      </View>
      
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={[styles.title, !isUnlocked && styles.lockedText]}>{achievement.name}</Text>
          <View style={styles.rewardBadge}>
            <Text style={styles.rewardText}>+{achievement.reward} XP</Text>
          </View>
        </View>
        
        <Text style={[styles.description, !isUnlocked && styles.lockedText]}>
          {achievement.description}
        </Text>
        
        {!isUnlocked && achievement.requirement > 1 && (
          <View style={styles.progressSection}>
            <View style={styles.progressBarBg}>
              <View style={[styles.progressBarFill, { width: `${progressPercent}%` }]} />
            </View>
            <Text style={styles.progressText}>
              {state.progress} / {achievement.requirement}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: Theme.colors.surfaceCard,
    borderColor: Theme.colors.surfaceCardBorder,
    borderWidth: Theme.cards.borderWidth,
    borderRadius: Theme.cards.borderRadius,
    padding: 16,
    marginBottom: 12,
    alignItems: 'center',
  },
  lockedContainer: {
    opacity: 0.6,
    backgroundColor: 'rgba(0,0,0,0.2)',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  icon: {
    fontSize: 24,
  },
  content: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Theme.colors.textPrimary,
    flex: 1,
  },
  rewardBadge: {
    backgroundColor: 'rgba(216, 98, 43, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  rewardText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: Theme.colors.accent,
  },
  description: {
    fontSize: Theme.typography.typeScale.cardSubtitle.fontSize,
    color: Theme.colors.textSecondary,
    marginBottom: 8,
  },
  lockedText: {
    color: Theme.colors.textMuted,
  },
  progressSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  progressBarBg: {
    flex: 1,
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 3,
    marginRight: 8,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: Theme.colors.accent,
    borderRadius: 3,
  },
  progressText: {
    fontSize: Theme.typography.typeScale.caption.fontSize,
    color: Theme.colors.textSecondary,
    width: 40,
    textAlign: 'right',
  }
});
