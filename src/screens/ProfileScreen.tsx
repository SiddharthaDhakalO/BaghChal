import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import UserService from '../services/UserService';
import AuthService from '../services/AuthService';
import { UserProfile, UserStats } from '../game-logic/types';
import { Theme } from '../theme';

interface ProfileScreenProps {
  onBack: () => void;
  onNavigate: (screen: 'achievements' | 'shop' | 'stats' | 'leaderboard' | 'history' | 'challenges') => void;
  onLogout: () => void;
}

const MenuItem = ({ icon, title, onPress }: { icon: any; title: string; onPress: () => void }) => (
  <TouchableOpacity style={styles.menuItem} onPress={onPress} activeOpacity={0.7}>
    <MaterialCommunityIcons name={icon} size={Theme.typography.iconSize} color={Theme.colors.textPrimary} style={styles.menuIcon} />
    <Text style={styles.menuTitle}>{title}</Text>
    <MaterialCommunityIcons name="chevron-right" size={Theme.typography.iconSize} color={Theme.colors.textMuted} />
  </TouchableOpacity>
);

const ProfileScreen: React.FC<ProfileScreenProps> = ({ onBack, onNavigate, onLogout }) => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [stats, setStats] = useState<UserStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    const p = await UserService.getProfile();
    const s = await UserService.getStats();
    setProfile(p);
    setStats(s);
    setLoading(false);
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      { 
        text: 'Logout', 
        style: 'default',
        onPress: async () => {
          await AuthService.logout();
          onLogout();
        }
      }
    ]);
  };

  if (loading || !profile || !stats) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color={Theme.colors.accent} />
      </View>
    );
  }

  // Reframed XP math: calculate progress within the current level (100 XP per level step)
  const currentLevelBaseXP = (profile.level - 1) * 100;
  const xpInCurrentLevel = Math.max(0, profile.xp - currentLevelBaseXP);
  const xpNeededForNext = Math.max(1, 100 - (xpInCurrentLevel % 100));
  const progressPercent = Math.min(100, Math.max(0, (xpInCurrentLevel % 100)));

  const winRate = stats.totalGames > 0 ? Math.round((stats.gamesWon / stats.totalGames) * 100) : 0;
  const joinedDate = new Date(profile.createdAt);
  const joinedDateStr = `Joined ${joinedDate.toLocaleString('default', { month: 'short' })} ${joinedDate.getFullYear()}`;

  return (
    <SafeAreaView style={styles.container}>
      {/* Header: Back button on left, Title in middle, Neutral Log out text on right */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} hitSlop={12} style={styles.headerLeft}>
          <Text style={styles.headerAction}>‹ Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Profile</Text>
        <TouchableOpacity onPress={handleLogout} hitSlop={12} style={styles.headerRight}>
          <Text style={styles.headerLogoutText}>Log out</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Profile Avatar Header */}
        <View style={styles.profileHeader}>
          <View style={styles.avatarCircle}>
            <MaterialCommunityIcons name="account-outline" size={32} color={Theme.colors.textPrimary} />
          </View>
          <Text style={styles.username}>{profile.username}</Text>
          <Text style={styles.memberSince}>{joinedDateStr}</Text>
        </View>

        {/* Reframed XP Section: "Level 5" ... "75 xp to level 6" */}
        <View style={styles.xpSection}>
          <View style={styles.xpHeader}>
            <Text style={styles.xpLevelLabel}>Level {profile.level}</Text>
            <Text style={styles.xpNeedLabel}>{xpNeededForNext} xp to level {profile.level + 1}</Text>
          </View>
          <View style={styles.progressBarBg}>
            <View style={[styles.progressBarFill, { width: `${progressPercent}%` }]} />
          </View>
        </View>

        {/* Hero Win Rate Card */}
        <View style={styles.heroWinRateCard}>
          <Text style={styles.heroWinRateValue}>{winRate}%</Text>
          <Text style={styles.heroWinRateLabel}>
            Win rate · {stats.gamesWon} of {stats.totalGames} games
          </Text>
        </View>

        {/* Secondary Stats Row (Games, Wins, Streak) */}
        <View style={styles.secondaryStatsRow}>
          <View style={styles.secondaryStatTile}>
            <Text style={styles.secondaryStatValue}>{stats.totalGames}</Text>
            <Text style={styles.secondaryStatLabel}>games</Text>
          </View>
          <View style={styles.secondaryStatTile}>
            <Text style={styles.secondaryStatValue}>{stats.gamesWon}</Text>
            <Text style={styles.secondaryStatLabel}>wins</Text>
          </View>
          <View style={styles.secondaryStatTile}>
            <Text style={styles.secondaryStatValue}>{stats.winStreak}</Text>
            <Text style={styles.secondaryStatLabel}>streak</Text>
          </View>
        </View>

        {/* Unified Navigation Menu */}
        <View style={styles.menuContainer}>
          <MenuItem icon="trophy-outline" title="Achievements" onPress={() => onNavigate('achievements')} />
          <MenuItem icon="store-outline" title="Shop" onPress={() => onNavigate('shop')} />
          <MenuItem icon="star-outline" title="Daily challenges" onPress={() => onNavigate('challenges')} />
          <MenuItem icon="chart-bar" title="Detailed stats" onPress={() => onNavigate('stats')} />
          <MenuItem icon="history" title="Game history" onPress={() => onNavigate('history')} />
          <MenuItem icon="podium" title="Leaderboard" onPress={() => onNavigate('leaderboard')} />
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
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 32,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerLeft: {
    width: 60,
  },
  headerRight: {
    width: 60,
    alignItems: 'flex-end',
  },
  headerAction: {
    color: Theme.colors.textPrimary,
    fontSize: 16,
  },
  headerLogoutText: {
    color: Theme.colors.textSecondary,
    fontSize: 14,
    fontWeight: '500',
  },
  title: {
    fontSize: Theme.typography.typeScale.screenTitle.fontSize,
    fontWeight: Theme.typography.typeScale.screenTitle.fontWeight,
    color: Theme.colors.textPrimary,
  },
  profileHeader: {
    alignItems: 'center',
    marginTop: 12,
    marginBottom: 20,
  },
  avatarCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: Theme.colors.surfaceCardBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  username: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Theme.colors.textPrimary,
    marginBottom: 2,
  },
  memberSince: {
    fontSize: Theme.typography.typeScale.caption.fontSize,
    color: Theme.colors.textMuted,
  },
  xpSection: {
    marginBottom: 20,
  },
  xpHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  xpLevelLabel: {
    color: Theme.colors.textPrimary,
    fontSize: 13,
    fontWeight: '600',
  },
  xpNeedLabel: {
    color: Theme.colors.textSecondary,
    fontSize: 13,
  },
  progressBarBg: {
    height: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: Theme.colors.accent,
    borderRadius: 3,
  },

  // Hero Win Rate Card
  heroWinRateCard: {
    backgroundColor: Theme.colors.surfaceCard,
    borderColor: Theme.colors.surfaceCardBorder,
    borderWidth: Theme.cards.borderWidth,
    borderRadius: Theme.cards.borderRadius,
    paddingVertical: 20,
    paddingHorizontal: 16,
    alignItems: 'center',
    marginBottom: 12,
  },
  heroWinRateValue: {
    fontSize: Theme.typography.typeScale.heroMetric.fontSize,
    fontWeight: Theme.typography.typeScale.heroMetric.fontWeight,
    color: Theme.colors.accent,
    marginBottom: 4,
  },
  heroWinRateLabel: {
    fontSize: Theme.typography.typeScale.cardSubtitle.fontSize,
    color: Theme.colors.textMuted,
  },

  // Secondary Stats Row
  secondaryStatsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 24,
  },
  secondaryStatTile: {
    flex: 1,
    backgroundColor: Theme.colors.surfaceCard,
    borderColor: Theme.colors.surfaceCardBorder,
    borderWidth: Theme.cards.borderWidth,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  secondaryStatValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Theme.colors.textPrimary,
    marginBottom: 2,
  },
  secondaryStatLabel: {
    fontSize: Theme.typography.typeScale.caption.fontSize,
    color: Theme.colors.textMuted,
  },

  // Unified Menu Container & List Items
  menuContainer: {
    backgroundColor: Theme.colors.surfaceCard,
    borderColor: Theme.colors.surfaceCardBorder,
    borderWidth: Theme.cards.borderWidth,
    borderRadius: Theme.cards.borderRadius,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
  },
  menuIcon: {
    marginRight: 14,
  },
  menuTitle: {
    flex: 1,
    fontSize: Theme.typography.typeScale.cardTitle.fontSize,
    fontWeight: Theme.typography.typeScale.cardTitle.fontWeight,
    color: Theme.colors.textPrimary,
  },
});

export default ProfileScreen;
