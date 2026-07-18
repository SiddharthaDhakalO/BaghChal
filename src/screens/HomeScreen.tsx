import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GameMode } from '../game-logic/types';

interface HomeScreenProps {
  onStartGame: (mode: GameMode) => void;
  onOpenTutorial: () => void;
}

const MenuButton = ({
  emoji,
  title,
  subtitle,
  onPress,
}: {
  emoji: string;
  title: string;
  subtitle: string;
  onPress: () => void;
}) => (
  <TouchableOpacity style={styles.menuButton} onPress={onPress} activeOpacity={0.8}>
    <Text style={styles.menuEmoji}>{emoji}</Text>
    <View style={styles.menuTextWrap}>
      <Text style={styles.menuTitle}>{title}</Text>
      <Text style={styles.menuSubtitle}>{subtitle}</Text>
    </View>
    <Text style={styles.chevron}>›</Text>
  </TouchableOpacity>
);

const HomeScreen: React.FC<HomeScreenProps> = ({ onStartGame, onOpenTutorial }) => (
  <LinearGradient colors={['#264653', '#1B3540']} style={styles.container}>
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Text style={styles.title}>Bagh-Chal</Text>
        <Text style={styles.subtitle}>बाघ चाल</Text>
        <Text style={styles.description}>Traditional Nepali Strategy Game</Text>
      </View>

      <View style={styles.menu}>
        <MenuButton
          emoji="🐐"
          title="Play as Goats"
          subtitle="vs AI tigers"
          onPress={() => onStartGame('AI_GOAT')}
        />
        <MenuButton
          emoji="🐯"
          title="Play as Tigers"
          subtitle="vs AI goats"
          onPress={() => onStartGame('AI_TIGER')}
        />
        <MenuButton
          emoji="👥"
          title="Two Players"
          subtitle="Pass and play on this device"
          onPress={() => onStartGame('LOCAL')}
        />
        <MenuButton
          emoji="📖"
          title="How to Play"
          subtitle="Rules and strategy"
          onPress={onOpenTutorial}
        />
      </View>

      <Text style={styles.footer}>Version 1.0.0</Text>
    </SafeAreaView>
  </LinearGradient>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: 24,
  },
  header: {
    alignItems: 'center',
    marginTop: 48,
  },
  title: {
    fontSize: 46,
    fontWeight: 'bold',
    color: '#FDFDF7',
  },
  subtitle: {
    fontSize: 24,
    color: '#E9C46A',
    marginTop: 6,
  },
  description: {
    fontSize: 14,
    color: '#FDFDF7',
    opacity: 0.7,
    marginTop: 8,
  },
  menu: {
    flex: 1,
    justifyContent: 'center',
    gap: 14,
  },
  menuButton: {
    backgroundColor: 'rgba(253, 253, 247, 0.08)',
    borderColor: 'rgba(253, 253, 247, 0.15)',
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 14,
  },
  menuEmoji: {
    fontSize: 30,
    marginRight: 14,
  },
  menuTextWrap: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FDFDF7',
  },
  menuSubtitle: {
    fontSize: 13,
    color: '#FDFDF7',
    opacity: 0.6,
    marginTop: 2,
  },
  chevron: {
    fontSize: 26,
    color: '#FDFDF7',
    opacity: 0.4,
  },
  footer: {
    textAlign: 'center',
    color: '#FDFDF7',
    opacity: 0.4,
    marginBottom: 16,
  },
});

export default HomeScreen;
