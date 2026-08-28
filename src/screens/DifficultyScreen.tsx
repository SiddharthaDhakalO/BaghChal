import React, { useState } from 'react';
import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import {
  AIDifficulty,
  DIFFICULTY_CONFIG,
  GameMode,
} from '../game-logic/types';
import { Theme } from '../theme';

interface DifficultyScreenProps {
  mode: GameMode;
  onSelect: (difficulty: AIDifficulty) => void;
  onBack: () => void;
}

const LEVELS: AIDifficulty[] = [1, 2, 3, 4, 5];

const getDifficultyColor = (level: AIDifficulty) => {
  switch (level) {
    case 1: return Theme.colors.difficulty.beginner;
    case 2: return Theme.colors.difficulty.easy;
    case 3: return Theme.colors.difficulty.medium;
    case 4: return Theme.colors.difficulty.hard;
    case 5: return Theme.colors.difficulty.pro;
    default: return Theme.colors.difficulty.medium;
  }
};

const DifficultyScreen: React.FC<DifficultyScreenProps> = ({
  mode,
  onSelect,
  onBack,
}) => {
  const [selected, setSelected] = useState<AIDifficulty>(3);

  const modeLabel = mode === 'AI_GOAT' ? 'Playing as Goats' : 'Playing as Tigers';
  const modeIcon = mode === 'AI_GOAT' ? 'sheep' : 'paw';

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack} hitSlop={12}>
            <Text style={styles.headerAction}>‹ Back</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Difficulty</Text>
          <View style={styles.headerSpacer} />
        </View>

        <View style={styles.modeIndicator}>
          <MaterialCommunityIcons name={modeIcon} size={Theme.typography.iconSize} color={Theme.colors.textSecondary} />
          <Text style={styles.modeLabel}>{modeLabel}</Text>
        </View>
        <Text style={styles.sectionTitle}>Choose your challenge</Text>

        <View style={styles.levelList}>
          {LEVELS.map((level) => {
            const config = DIFFICULTY_CONFIG[level];
            const isSelected = selected === level;
            const diffColor = getDifficultyColor(level);

            return (
              <TouchableOpacity
                key={level}
                style={[
                  styles.levelCard,
                  { borderLeftColor: diffColor },
                  isSelected && {
                    borderColor: diffColor,
                    backgroundColor: diffColor + '1A', // 10% opacity
                  },
                ]}
                onPress={() => setSelected(level)}
                activeOpacity={0.7}
              >
                <View style={[styles.iconWrap, { backgroundColor: diffColor + '26' }]}>
                   <MaterialCommunityIcons name="brain" size={24} color={diffColor} />
                </View>
                <View style={styles.levelTextWrap}>
                  <Text style={styles.levelLabel}>{config.label}</Text>
                  <Text style={styles.levelDesc}>{config.description}</Text>
                </View>
                {isSelected && (
                  <View style={[styles.checkBadge, { backgroundColor: diffColor }]}>
                    <MaterialCommunityIcons name="check" size={18} color={Theme.colors.background} />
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
            <Text style={styles.startButtonText}>Start Game</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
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
    color: Theme.colors.textPrimary,
    fontSize: 17,
    width: 70,
  },
  headerSpacer: {
    width: 70,
  },
  title: {
    fontSize: Theme.typography.typeScale.screenTitle.fontSize,
    fontWeight: Theme.typography.typeScale.screenTitle.fontWeight,
    color: Theme.colors.textPrimary,
  },
  modeIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    gap: 6,
  },
  modeLabel: {
    color: Theme.colors.textSecondary,
    fontSize: 16,
    fontWeight: '600',
  },
  sectionTitle: {
    textAlign: 'center',
    color: Theme.colors.textSecondary,
    fontSize: 14,
    marginTop: 6,
    marginBottom: 20,
  },
  levelList: {
    flex: 1,
    paddingHorizontal: 20,
    gap: 12,
    justifyContent: 'center',
  },
  levelCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Theme.colors.surfaceCard,
    borderColor: Theme.colors.surfaceCardBorder,
    borderWidth: Theme.cards.borderWidth,
    borderLeftWidth: 4,
    borderRadius: Theme.cards.borderRadius,
    padding: Theme.cards.padding,
  },
  iconWrap: {
    width: 42,
    height: 42,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  levelTextWrap: {
    flex: 1,
  },
  levelLabel: {
    fontSize: 17,
    fontWeight: '600',
    color: Theme.colors.textPrimary,
  },
  levelDesc: {
    fontSize: 12,
    color: Theme.colors.textSecondary,
    marginTop: 2,
  },
  checkBadge: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10,
  },
  footer: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    paddingTop: 12,
  },
  startButton: {
    backgroundColor: Theme.colors.accent,
    paddingVertical: 16,
    alignItems: 'center',
    borderRadius: Theme.cards.borderRadius,
  },
  startButtonText: {
    color: Theme.colors.background,
    fontSize: 18,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
});

export default DifficultyScreen;
