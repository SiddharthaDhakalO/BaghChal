import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import UserService from '../services/UserService';
import { UserStats, AIDifficulty, DIFFICULTY_CONFIG } from '../game-logic/types';
import { Theme } from '../theme';
import { StatCard } from '../components/StatCard';

interface StatsScreenProps {
  onBack: () => void;
}

const formatTime = (seconds: number): string => {
  if (seconds <= 0 || seconds >= 999999) return '—';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
};

const StatsScreen: React.FC<StatsScreenProps> = ({ onBack }) => {
  const [stats, setStats] = useState<UserStats | null>(null);

  useEffect(() => {
    UserService.getStats().then(setStats);
  }, []);

  if (!stats) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color={Theme.colors.accent} />
      </View>
    );
  }

  const winRate = stats.totalGames > 0 ? Math.round((stats.gamesWon / stats.totalGames) * 100) : 0;
  const tigerWinRate = stats.tigerGames > 0 ? Math.round((stats.tigerWins / stats.tigerGames) * 100) : 0;
  const goatWinRate = stats.goatGames > 0 ? Math.round((stats.goatWins / stats.goatGames) * 100) : 0;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} hitSlop={12}>
          <Text style={styles.headerAction}>‹ Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Statistics</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.sectionTitle}>Overview</Text>
        <View style={styles.statsGrid}>
          <StatCard label="Total Games" value={stats.totalGames} />
          <StatCard label="Wins" value={stats.gamesWon} />
          <StatCard label="Losses" value={stats.gamesLost} />
        </View>
        <View style={styles.statsGrid}>
          <StatCard label="Win Rate" value={`${winRate}%`} highlight={winRate > 50} />
          <StatCard label="Current Streak" value={stats.winStreak} />
          <StatCard label="Best Streak" value={stats.bestWinStreak} highlight={stats.bestWinStreak >= 5} />
        </View>

        <Text style={styles.sectionTitle}>Time</Text>
        <View style={styles.statsGrid}>
          <StatCard label="Play Time" value={formatTime(stats.totalPlayTime)} />
          <StatCard label="Avg Game" value={formatTime(stats.averageGameTime)} />
          <StatCard label="Fastest Win" value={formatTime(stats.fastestWin)} highlight={stats.fastestWin < 120} />
        </View>

        <Text style={styles.sectionTitle}>🐯 As Tigers</Text>
        <View style={styles.statsGrid}>
          <StatCard label="Games" value={stats.tigerGames} />
          <StatCard label="Wins" value={stats.tigerWins} />
          <StatCard label="Win Rate" value={`${tigerWinRate}%`} highlight={tigerWinRate > 50} />
        </View>
        <View style={styles.statsGrid}>
          <StatCard label="Goats Captured" value={stats.goatsCaptured} />
        </View>

        <Text style={styles.sectionTitle}>🐐 As Goats</Text>
        <View style={styles.statsGrid}>
          <StatCard label="Games" value={stats.goatGames} />
          <StatCard label="Wins" value={stats.goatWins} />
          <StatCard label="Win Rate" value={`${goatWinRate}%`} highlight={goatWinRate > 50} />
        </View>
        <View style={styles.statsGrid}>
          <StatCard label="Tigers Trapped" value={stats.tigersTrapped} />
        </View>

        <Text style={styles.sectionTitle}>AI Victories</Text>
        <View style={styles.aiList}>
          {([1, 2, 3, 4, 5] as AIDifficulty[]).map((level) => {
            const config = DIFFICULTY_CONFIG[level];
            const wins = stats.aiWins[level];
            return (
              <View key={level} style={styles.aiRow}>
                <Text style={styles.aiEmoji}>{config.emoji}</Text>
                <Text style={styles.aiLabel}>{config.label}</Text>
                <View style={styles.aiWinsBadge}>
                  <MaterialCommunityIcons name="trophy" size={Theme.typography.iconSize} color={Theme.colors.accent} />
                  <Text style={styles.aiWinsText}>{wins}</Text>
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
  center: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerAction: {
    color: Theme.colors.textPrimary,
    fontSize: 16,
    width: 60,
  },
  headerSpacer: {
    width: 60,
  },
  title: {
    fontSize: Theme.typography.typeScale.screenTitle.fontSize,
    fontWeight: Theme.typography.typeScale.screenTitle.fontWeight,
    color: Theme.colors.textPrimary,
  },
  scrollContent: {
    padding: 20,
    paddingTop: 8,
  },
  sectionTitle: {
    fontSize: Theme.typography.typeScale.sectionTitle.fontSize,
    fontWeight: Theme.typography.typeScale.sectionTitle.fontWeight,
    color: Theme.colors.textSecondary,
    marginTop: 16,
    marginBottom: 10,
  },
  statsGrid: {
    flexDirection: 'row',
  },
  aiList: {
    backgroundColor: Theme.colors.surfaceCard,
    borderColor: Theme.colors.surfaceCardBorder,
    borderWidth: Theme.cards.borderWidth,
    borderRadius: Theme.cards.borderRadius,
    overflow: 'hidden',
  },
  aiRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Theme.cards.padding,
    borderBottomWidth: 1,
    borderBottomColor: Theme.colors.surfaceCardBorder,
  },
  aiEmoji: {
    fontSize: 20,
    marginRight: 12,
  },
  aiLabel: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: Theme.colors.textPrimary,
  },
  aiWinsBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(216, 98, 43, 0.12)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  aiWinsText: {
    color: Theme.colors.accent,
    fontWeight: 'bold',
    fontSize: 14,
  },
});

export default StatsScreen;
