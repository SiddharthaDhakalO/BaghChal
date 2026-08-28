import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import UserService from '../services/UserService';
import { GameResult, DIFFICULTY_CONFIG } from '../game-logic/types';
import { Theme } from '../theme';

interface GameHistoryScreenProps {
  onBack: () => void;
}

const formatDuration = (seconds: number): string => {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
};

const formatDate = (timestamp: number): string => {
  const date = new Date(timestamp);
  const now = new Date();
  const isToday = date.toDateString() === now.toDateString();
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday = date.toDateString() === yesterday.toDateString();

  const time = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  if (isToday) return `Today, ${time}`;
  if (isYesterday) return `Yesterday, ${time}`;
  return `${date.toLocaleDateString()}, ${time}`;
};

const HistoryItem = ({ result }: { result: GameResult }) => {
  const isLocal = result.playerRole === null;
  const isWin = !isLocal && result.winner === result.playerRole && result.winner !== null;

  const outcomeColor = isLocal
    ? Theme.colors.textSecondary
    : isWin ? '#4CAF50' : Theme.colors.danger;
  const outcomeLabel = isLocal
    ? `${result.winner === 'TIGER' ? 'Tigers' : 'Goats'} won`
    : isWin ? 'Victory' : 'Defeat';

  return (
    <View style={styles.item}>
      <View style={[styles.outcomeStripe, { backgroundColor: outcomeColor }]} />
      <View style={styles.roleIcon}>
        <Text style={styles.roleEmoji}>
          {isLocal ? '👥' : result.playerRole === 'TIGER' ? '🐯' : '🐐'}
        </Text>
      </View>
      <View style={styles.itemBody}>
        <View style={styles.itemTopRow}>
          <Text style={[styles.outcomeText, { color: outcomeColor }]}>{outcomeLabel}</Text>
          {result.aiDifficulty && (
            <View style={styles.difficultyBadge}>
              <Text style={styles.difficultyText}>
                {DIFFICULTY_CONFIG[result.aiDifficulty].emoji} {DIFFICULTY_CONFIG[result.aiDifficulty].label}
              </Text>
            </View>
          )}
        </View>
        <Text style={styles.itemDetail}>
          {result.moves} moves · {formatDuration(result.duration)} · {result.goatsCaptured} captured
        </Text>
        <Text style={styles.itemDate}>{formatDate(result.timestamp)}</Text>
      </View>
    </View>
  );
};

const GameHistoryScreen: React.FC<GameHistoryScreenProps> = ({ onBack }) => {
  const [history, setHistory] = useState<GameResult[] | null>(null);

  useEffect(() => {
    UserService.getGameHistory().then(setHistory);
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} hitSlop={12}>
          <Text style={styles.headerAction}>‹ Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Game History</Text>
        <View style={styles.headerSpacer} />
      </View>

      {!history ? (
        <View style={[styles.container, styles.center]}>
          <ActivityIndicator size="large" color={Theme.colors.accent} />
        </View>
      ) : history.length === 0 ? (
        <View style={[styles.container, styles.center]}>
          <MaterialCommunityIcons name="gamepad-variant-outline" size={64} color={Theme.colors.textSecondary} />
          <Text style={styles.emptyTitle}>No games yet</Text>
          <Text style={styles.emptySubtitle}>Play a game and it will show up here.</Text>
        </View>
      ) : (
        <FlatList
          data={history}
          keyExtractor={(item, index) => `${item.timestamp}-${index}`}
          renderItem={({ item }) => <HistoryItem result={item} />}
          contentContainerStyle={styles.listContent}
        />
      )}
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
  listContent: {
    padding: 16,
    gap: 10,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Theme.colors.surfaceCard,
    borderColor: Theme.colors.surfaceCardBorder,
    borderWidth: Theme.cards.borderWidth,
    borderRadius: Theme.cards.borderRadius,
    overflow: 'hidden',
  },
  outcomeStripe: {
    width: 4,
    alignSelf: 'stretch',
  },
  roleIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.06)',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
    marginVertical: 12,
  },
  roleEmoji: {
    fontSize: 22,
  },
  itemBody: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  itemTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  outcomeText: {
    fontSize: 15,
    fontWeight: 'bold',
  },
  difficultyBadge: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  difficultyText: {
    fontSize: 11,
    color: Theme.colors.textSecondary,
  },
  itemDetail: {
    fontSize: 12,
    color: Theme.colors.textSecondary,
    marginTop: 4,
  },
  itemDate: {
    fontSize: 11,
    color: Theme.colors.textMuted,
    marginTop: 2,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Theme.colors.textPrimary,
    marginTop: 16,
  },
  emptySubtitle: {
    fontSize: 13,
    color: Theme.colors.textSecondary,
    marginTop: 4,
  },
});

export default GameHistoryScreen;
