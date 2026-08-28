import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import UserService from '../services/UserService';
import { Theme } from '../theme';

interface LeaderboardScreenProps {
  onBack: () => void;
}

interface LeaderboardEntry {
  rank: number;
  username: string;
  avatar: string;
  level: number;
  score: number;
  isUser: boolean;
}

const BOT_NAMES = [
  'TigerKing_KTM', 'GoatWhisperer', 'HimalayanHunter', 'BaghMaster', 'PokharaPro',
  'SherpaStrategist', 'EverestElite', 'KathmanduKnight', 'LumbiniLegend', 'AnnapurnaAce',
  'MustangMover', 'ChitwanChamp', 'YetiPlayer', 'GurkhaGamer', 'PashupatiPro',
  'SagarmathaStar', 'BhaktapurBoss', 'PatanPlayer', 'NamcheNinja', 'DolpaDominator',
];

const BOT_AVATARS = ['🦁', '🐺', '🦊', '🐻', '🐼', '🦝', '🐨', '🐹', '🦉', '🦅'];

// Deterministic pseudo-random so the board is stable across visits
const seededRandom = (seed: number) => {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
};

const buildLeaderboard = (userScore: number, username: string, avatar: string, level: number): LeaderboardEntry[] => {
  const entries: LeaderboardEntry[] = BOT_NAMES.map((name, i) => {
    const r1 = seededRandom(i + 1);
    const r2 = seededRandom((i + 1) * 7);
    // Spread bot scores around the user's score so the board looks alive
    // and the user is never dead-last or trivially first.
    const offset = Math.floor((r1 - 0.45) * Math.max(userScore, 400) * 1.6);
    const score = Math.max(10, userScore + offset);
    return {
      rank: 0,
      username: name,
      avatar: BOT_AVATARS[i % BOT_AVATARS.length],
      level: Math.max(1, Math.floor(score / 300) + Math.floor(r2 * 3)),
      score,
      isUser: false,
    };
  });

  entries.push({ rank: 0, username, avatar, level, score: userScore, isUser: true });
  entries.sort((a, b) => b.score - a.score);
  entries.forEach((e, i) => { e.rank = i + 1; });
  return entries;
};

const RANK_COLORS: Record<number, string> = {
  1: '#FFD700',
  2: '#C0C0C0',
  3: '#CD7F32',
};

const LeaderboardScreen: React.FC<LeaderboardScreenProps> = ({ onBack }) => {
  const [entries, setEntries] = useState<LeaderboardEntry[] | null>(null);

  useEffect(() => {
    const load = async () => {
      const profile = await UserService.getProfile();
      const stats = await UserService.getStats();
      // Score formula: accumulated XP across levels + win contribution
      const levelXp = profile ? ((profile.level - 1) * profile.level / 2) * 100 + profile.xp : 0;
      const score = Math.floor(levelXp + (stats.gamesWon * 25) + (stats.bestWinStreak * 10));
      setEntries(buildLeaderboard(
        score,
        profile?.username ?? 'You',
        profile?.avatar ?? '👤',
        profile?.level ?? 1,
      ));
    };
    load();
  }, []);

  if (!entries) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color={Theme.colors.accent} />
      </View>
    );
  }

  const userEntry = entries.find(e => e.isUser);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} hitSlop={12}>
          <Text style={styles.headerAction}>‹ Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Leaderboard</Text>
        <View style={styles.headerSpacer} />
      </View>

      {userEntry && (
        <View style={styles.userSummary}>
          <Text style={styles.userSummaryRank}>#{userEntry.rank}</Text>
          <View style={styles.userSummaryText}>
            <Text style={styles.userSummaryLabel}>Your Rank</Text>
            <Text style={styles.userSummaryScore}>{userEntry.score.toLocaleString()} points</Text>
          </View>
          <Text style={styles.userSummaryAvatar}>{userEntry.avatar}</Text>
        </View>
      )}

      <FlatList
        data={entries}
        keyExtractor={(item) => item.username}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <View style={[styles.row, item.isUser && styles.userRow]}>
            <View style={[styles.rankBadge, item.rank <= 3 && { backgroundColor: RANK_COLORS[item.rank] }]}>
              <Text style={[styles.rankText, item.rank <= 3 && styles.rankTextTop]}>
                {item.rank}
              </Text>
            </View>
            <Text style={styles.avatar}>{item.avatar}</Text>
            <View style={styles.rowBody}>
              <Text style={[styles.rowName, item.isUser && styles.userName]} numberOfLines={1}>
                {item.username}{item.isUser ? ' (You)' : ''}
              </Text>
              <Text style={styles.rowLevel}>Level {item.level}</Text>
            </View>
            <Text style={[styles.rowScore, item.isUser && styles.userName]}>
              {item.score.toLocaleString()}
            </Text>
          </View>
        )}
      />

      <Text style={styles.footerNote}>Local leaderboard · Play games to climb the ranks!</Text>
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
  userSummary: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(216, 98, 43, 0.12)',
    borderColor: Theme.colors.accent,
    borderWidth: Theme.cards.borderWidth,
    borderRadius: Theme.cards.borderRadius,
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 16,
  },
  userSummaryRank: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Theme.colors.accent,
    marginRight: 16,
  },
  userSummaryText: {
    flex: 1,
  },
  userSummaryLabel: {
    fontSize: 12,
    color: Theme.colors.textSecondary,
  },
  userSummaryScore: {
    fontSize: 17,
    fontWeight: 'bold',
    color: Theme.colors.textPrimary,
    marginTop: 2,
  },
  userSummaryAvatar: {
    fontSize: 32,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 8,
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Theme.colors.surfaceCard,
    borderColor: Theme.colors.surfaceCardBorder,
    borderWidth: Theme.cards.borderWidth,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  userRow: {
    borderColor: Theme.colors.accent,
    backgroundColor: 'rgba(216, 98, 43, 0.08)',
  },
  rankBadge: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  rankText: {
    fontSize: 13,
    fontWeight: 'bold',
    color: Theme.colors.textSecondary,
  },
  rankTextTop: {
    color: Theme.colors.background,
  },
  avatar: {
    fontSize: 24,
    marginRight: 10,
  },
  rowBody: {
    flex: 1,
  },
  rowName: {
    fontSize: 14,
    fontWeight: '600',
    color: Theme.colors.textPrimary,
  },
  userName: {
    color: Theme.colors.accent,
  },
  rowLevel: {
    fontSize: 11,
    color: Theme.colors.textSecondary,
    marginTop: 1,
  },
  rowScore: {
    fontSize: 14,
    fontWeight: 'bold',
    color: Theme.colors.textPrimary,
  },
  footerNote: {
    textAlign: 'center',
    fontSize: Theme.typography.typeScale.caption.fontSize,
    color: Theme.colors.textMuted,
    paddingVertical: 10,
  },
});

export default LeaderboardScreen;
