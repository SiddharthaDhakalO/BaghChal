import React, { useState } from 'react';
import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  AIDifficulty,
  DIFFICULTY_CONFIG,
  GameMode,
} from '../game-logic/types';

interface DifficultyScreenProps {
  mode: GameMode;
  onSelect: (difficulty: AIDifficulty) => void;
  onBack: () => void;
}

const LEVELS: AIDifficulty[] = [1, 2, 3, 4, 5];

const DifficultyScreen: React.FC<DifficultyScreenProps> = ({
  mode,
  onSelect,
  onBack,
}) => {
  const [selected, setSelected] = useState<AIDifficulty>(3);

  const modeLabel =
    mode === 'AI_GOAT' ? '🐐 Playing as Goats' : '🐯 Playing as Tigers';

  return (
    <LinearGradient colors={['#264653', '#1B3540']} style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack} hitSlop={12}>
            <Text style={styles.headerAction}>‹ Back</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Difficulty</Text>
          <View style={styles.headerSpacer} />
        </View>

        <Text style={styles.modeLabel}>{modeLabel}</Text>
        <Text style={styles.sectionTitle}>Choose your challenge</Text>

        <View style={styles.levelList}>
          {LEVELS.map((level) => {
            const config = DIFFICULTY_CONFIG[level];
            const isSelected = selected === level;
            return (
              <TouchableOpacity
                key={level}
                style={[
                  styles.levelCard,
                  isSelected && styles.levelCardSelected,
                ]}
                onPress={() => setSelected(level)}
                activeOpacity={0.7}
              >
                <Text style={styles.levelEmoji}>{config.emoji}</Text>
                <View style={styles.levelTextWrap}>
                  <Text style={styles.levelLabel}>{config.label}</Text>
                  <Text style={styles.levelDesc}>{config.description}</Text>
                </View>
                {isSelected && (
                  <View style={styles.checkBadge}>
                    <Text style={styles.checkMark}>✓</Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.footer}>
          <TouchableOpacity
            style={styles.startButton}
            onPress={() => onSelect(selected)}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={['#E76F51', '#D4543A']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.startButtonGradient}
            >
              <Text style={styles.startButtonText}>Start Game</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerAction: {
    color: '#FDFDF7',
    fontSize: 17,
    width: 70,
  },
  headerSpacer: {
    width: 70,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FDFDF7',
  },
  modeLabel: {
    textAlign: 'center',
    color: '#E9C46A',
    fontSize: 16,
    fontWeight: '600',
    marginTop: 8,
  },
  sectionTitle: {
    textAlign: 'center',
    color: '#FDFDF7',
    opacity: 0.6,
    fontSize: 14,
    marginTop: 6,
    marginBottom: 20,
  },
  levelList: {
    flex: 1,
    paddingHorizontal: 20,
    gap: 10,
    justifyContent: 'center',
  },
  levelCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(253, 253, 247, 0.06)',
    borderColor: 'rgba(253, 253, 247, 0.1)',
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
  },
  levelCardSelected: {
    backgroundColor: 'rgba(233, 196, 106, 0.12)',
    borderColor: '#E9C46A',
    borderWidth: 1.5,
    shadowColor: '#E9C46A',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 4,
  },
  levelEmoji: {
    fontSize: 28,
    marginRight: 14,
    width: 38,
    textAlign: 'center',
  },
  levelTextWrap: {
    flex: 1,
  },
  levelLabel: {
    fontSize: 17,
    fontWeight: '600',
    color: '#FDFDF7',
  },
  levelDesc: {
    fontSize: 12,
    color: '#FDFDF7',
    opacity: 0.55,
    marginTop: 2,
  },
  checkBadge: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#E9C46A',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10,
  },
  checkMark: {
    color: '#264653',
    fontSize: 15,
    fontWeight: 'bold',
  },
  footer: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    paddingTop: 12,
  },
  startButton: {
    borderRadius: 14,
    overflow: 'hidden',
  },
  startButtonGradient: {
    paddingVertical: 16,
    alignItems: 'center',
    borderRadius: 14,
  },
  startButtonText: {
    color: '#FDFDF7',
    fontSize: 18,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
});

export default DifficultyScreen;
