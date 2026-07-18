import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import UserService from '../services/UserService';
import AuthService from '../services/AuthService';
import { UserProfile, UserStats } from '../game-logic/types';
import { Theme } from '../theme';
import { StatCard } from '../components/StatCard';

interface ProfileScreenProps {
  onBack: () => void;
  onNavigate: (screen: 'achievements' | 'shop' | 'stats' | 'leaderboard' | 'history' | 'challenges') => void;
  onLogout: () => void;
}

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
        style: 'destructive',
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
        <ActivityIndicator size="large" color={Theme.colors.accentGold} />
      </View>
    );
  }

  const nextLevelXP = profile.level * 100;
  const progressPercent = Math.min(100, Math.max(0, (profile.xp / nextLevelXP) * 100));
  const winRate = stats.totalGames > 0 ? Math.round((stats.gamesWon / stats.totalGames) * 100) : 0;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} hitSlop={12}>
          <Text style={styles.headerAction}>‹ Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Profile</Text>
        <TouchableOpacity onPress={handleLogout} hitSlop={12}>
          <Text style={[styles.headerAction, { color: '#EF4444' }]}>Logout</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Profile Header */}
        <View style={styles.profileHeader}>
          <View style={styles.avatarContainer}>
            <Text style={styles.avatar}>{profile.avatar}</Text>
            <View style={styles.levelBadge}>
              <Text style={styles.levelText}>{profile.level}</Text>
            </View>
          </View>
          <Text style={styles.username}>{profile.username}</Text>
          <Text style={styles.memberSince}>Joined {new Date(profile.createdAt).toLocaleDateString()}</Text>
        </View>

        {/* XP Progress */}
        <View style={styles.xpSection}>
          <View style={styles.xpHeader}>
            <Text style={styles.xpLabel}>Level {profile.level}</Text>
            <Text style={styles.xpValue}>{profile.xp} / {nextLevelXP} XP</Text>
          </View>
          <View style={styles.progressBarBg}>
            <View style={[styles.progressBarFill, { width: `${progressPercent}%` }]} />
          </View>
        </View>

        {/* Quick Stats */}
        <View style={styles.statsGrid}>
          <StatCard label="Games" value={stats.totalGames} />
          <StatCard label="Wins" value={stats.gamesWon} />
          <StatCard label="Win Rate" value={`${winRate}%`} highlight={winRate > 50} />
          <StatCard label="Streak" value={stats.winStreak} highlight={stats.winStreak > 2} />
        </View>

        {/* Navigation Menu */}
        <View style={styles.menu}>
          <MenuItem 
            icon="medal" 
            title="Achievements" 
            subtitle="View unlocked badges"
            onPress={() => onNavigate('achievements')} 
          />
          <MenuItem 
            icon="palette" 
            title="Piece Designs" 
            subtitle="Customize tigers and goats"
            onPress={() => onNavigate('shop')} 
          />
          <MenuItem 
            icon="star-circle" 
            title="Daily Challenges" 
            subtitle="Complete tasks for XP"
            onPress={() => onNavigate('challenges')} 
          />
          <MenuItem 
            icon="chart-bar" 
            title="Detailed Stats" 
            subtitle="Win rates, times, and more"
            onPress={() => onNavigate('stats')} 
          />
          <MenuItem 
            icon="history" 
            title="Game History" 
            subtitle="Past 50 games"
            onPress={() => onNavigate('history')} 
          />
          <MenuItem 
            icon="trophy" 
            title="Leaderboard" 
            subtitle="See how you rank"
            onPress={() => onNavigate('leaderboard')} 
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const MenuItem = ({ icon, title, subtitle, onPress }: { icon: any, title: string, subtitle: string, onPress: () => void }) => (
  <TouchableOpacity style={styles.menuItem} onPress={onPress}>
    <View style={styles.menuIconContainer}>
      <MaterialCommunityIcons name={icon} size={24} color={Theme.colors.accentGold} />
    </View>
    <View style={styles.menuText}>
      <Text style={styles.menuTitle}>{title}</Text>
      <Text style={styles.menuSubtitle}>{subtitle}</Text>
    </View>
    <MaterialCommunityIcons name="chevron-right" size={24} color={Theme.colors.textSecondary} />
  </TouchableOpacity>
);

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
    padding: 20,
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
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Theme.colors.textPrimary,
  },
  profileHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  avatarContainer: {
    position: 'relative',
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  avatar: {
    fontSize: 40,
  },
  levelBadge: {
    position: 'absolute',
    bottom: -5,
    right: -5,
    backgroundColor: Theme.colors.accentGold,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Theme.colors.background,
  },
  levelText: {
    color: Theme.colors.background,
    fontWeight: 'bold',
    fontSize: 12,
  },
  username: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Theme.colors.textPrimary,
    marginBottom: 4,
  },
  memberSince: {
    fontSize: 12,
    color: Theme.colors.textSecondary,
  },
  xpSection: {
    backgroundColor: Theme.colors.surfaceCard,
    padding: 16,
    borderRadius: 16,
    marginBottom: 24,
  },
  xpHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  xpLabel: {
    color: Theme.colors.textPrimary,
    fontWeight: 'bold',
  },
  xpValue: {
    color: Theme.colors.textSecondary,
    fontSize: 12,
  },
  progressBarBg: {
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: Theme.colors.accentGold,
    borderRadius: 4,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 24,
  },
  menu: {
    backgroundColor: Theme.colors.surfaceCard,
    borderRadius: 16,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  menuIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 215, 0, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  menuText: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Theme.colors.textPrimary,
  },
  menuSubtitle: {
    fontSize: 12,
    color: Theme.colors.textSecondary,
    marginTop: 2,
  }
});

export default ProfileScreen;
