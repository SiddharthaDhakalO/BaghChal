import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { GameMode } from '../game-logic/types';
import { Theme } from '../theme';

interface HomeScreenProps {
  onStartGame: (mode: GameMode) => void;
  onOpenTutorial: () => void;
}

const MenuButton = ({
  iconName,
  title,
  subtitle,
  onPress,
  variant,
}: {
  iconName: keyof typeof MaterialCommunityIcons.glyphMap;
  title: string;
  subtitle: string;
  onPress: () => void;
  variant: 'tiger' | 'goat' | 'neutral';
}) => {
  const isTiger = variant === 'tiger';
  const isGoat = variant === 'goat';

  const cardStyle = [
    styles.menuButton,
    isGoat && styles.menuButtonGoat,
    variant === 'neutral' && styles.menuButtonNeutral,
  ];

  const content = (
    <>
      <View style={[styles.iconWrap, isTiger && styles.iconWrapLight, isGoat && styles.iconWrapDark, variant === 'neutral' && styles.iconWrapNeutral]}>
        <MaterialCommunityIcons 
          name={iconName} 
          size={26} 
          color={isTiger ? Theme.colors.background : isGoat ? Theme.colors.background : Theme.colors.accentGold} 
        />
      </View>
      <View style={styles.menuTextWrap}>
        <Text style={[styles.menuTitle, isGoat && styles.menuTitleGoat]}>{title}</Text>
        <Text style={[styles.menuSubtitle, isGoat && styles.menuSubtitleGoat]}>{subtitle}</Text>
      </View>
      <MaterialCommunityIcons 
        name="chevron-right" 
        size={26} 
        color={isGoat ? Theme.colors.textOnGoatCard : Theme.colors.textSecondary} 
      />
    </>
  );

  if (isTiger) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.8} style={styles.menuButtonWrapper}>
        <LinearGradient
          colors={Theme.colors.accentTiger}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.menuButtonTiger}
        >
          {content}
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity style={cardStyle} onPress={onPress} activeOpacity={0.8}>
      {content}
    </TouchableOpacity>
  );
};

const HomeScreen: React.FC<HomeScreenProps> = ({ onStartGame, onOpenTutorial }) => (
  <View style={styles.container}>
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Text style={styles.title}>Bagh-Chal</Text>
        <Text style={styles.subtitle}>बाघ चाल</Text>
        <Text style={styles.description}>Traditional Nepali strategy game</Text>
      </View>

      <View style={styles.menu}>
        <MenuButton
          iconName="paw"
          title="Play as tigers"
          subtitle="Hunt the goats"
          variant="tiger"
          onPress={() => onStartGame('AI_TIGER')}
        />
        <MenuButton
          iconName="sheep"
          title="Play as goats"
          subtitle="Trap the tigers"
          variant="goat"
          onPress={() => onStartGame('AI_GOAT')}
        />
        <MenuButton
          iconName="account-multiple"
          title="Two players"
          subtitle="Pass and play"
          variant="neutral"
          onPress={() => onStartGame('LOCAL')}
        />
        <MenuButton
          iconName="book-open-variant"
          title="How to play"
          subtitle="Rules and strategy"
          variant="neutral"
          onPress={onOpenTutorial}
        />
      </View>

      <Text style={styles.footer}>Version 1.0.0</Text>
    </SafeAreaView>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: 24,
  },
  header: {
    alignItems: 'center',
    marginTop: 64,
    marginBottom: 40,
  },
  title: {
    fontSize: Theme.typography.titleSize,
    fontWeight: Theme.typography.fontWeightMedium,
    color: Theme.colors.textPrimary,
  },
  subtitle: {
    fontSize: Theme.typography.devanagariSize,
    fontWeight: Theme.typography.fontWeightMedium,
    color: Theme.colors.accentGold,
    marginTop: 4,
  },
  description: {
    fontSize: 14,
    color: Theme.colors.textSecondary,
    marginTop: 16,
  },
  menu: {
    flex: 1,
    justifyContent: 'center',
    gap: 16,
  },
  menuButtonWrapper: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  menuButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
  },
  menuButtonTiger: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
  },
  menuButtonGoat: {
    backgroundColor: Theme.colors.accentGoat,
  },
  menuButtonNeutral: {
    backgroundColor: Theme.colors.surfaceCard,
    borderColor: Theme.colors.surfaceCardBorder,
    borderWidth: 1,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  iconWrapLight: {
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  iconWrapDark: {
    backgroundColor: 'rgba(0,0,0,0.1)',
  },
  iconWrapNeutral: {
    backgroundColor: 'rgba(0,0,0,0.2)',
  },
  menuTextWrap: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: Theme.colors.textPrimary,
  },
  menuTitleGoat: {
    color: Theme.colors.textOnGoatCard,
  },
  menuSubtitle: {
    fontSize: 13,
    color: Theme.colors.textPrimary,
    opacity: 0.8,
    marginTop: 2,
  },
  menuSubtitleGoat: {
    color: Theme.colors.textOnGoatCard,
    opacity: 0.7,
  },
  footer: {
    textAlign: 'center',
    color: Theme.colors.textSecondary,
    opacity: 0.6,
    marginBottom: 24,
    fontSize: 12,
  },
});

export default HomeScreen;
