import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { GameMode, UserProfile } from '../game-logic/types';
import UserService from '../services/UserService';
import { Theme } from '../theme';

interface HomeScreenProps {
  onStartGame: (mode: GameMode) => void;
  onOpenTutorial: () => void;
  onOpenProfile: () => void;
  onOpenChallenges: () => void;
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

  // All non-tiger cards get the same structural treatment — differentiated by icon + label only.
  // This enforces the "one accent per screen" rule: only the tiger button gets orange.
  const cardStyle = [
    styles.menuButton,
    styles.menuButtonStructural,
  ];

  const iconColor = isTiger ? Theme.colors.background : Theme.colors.textPrimary;

  const content = (
    <>
      <View style={[styles.iconWrap, isTiger ? styles.iconWrapAccent : styles.iconWrapNeutral]}>
        <MaterialCommunityIcons
          name={iconName}
          size={Theme.typography.iconSizeLarge}
          color={iconColor}
        />
      </View>
      <View style={styles.menuTextWrap}>
        <Text style={styles.menuTitle}>{title}</Text>
        <Text style={styles.menuSubtitle}>{subtitle}</Text>
      </View>
      <MaterialCommunityIcons
        name="chevron-right"
        size={Theme.typography.iconSize}
        color={Theme.colors.textMuted}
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

const HomeScreen: React.FC<HomeScreenProps> = ({ onStartGame, onOpenTutorial, onOpenProfile, onOpenChallenges }) => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [pendingChallenges, setPendingChallenges] = useState(0);

  useEffect(() => {
    const load = async () => {
      const p = await UserService.getProfile();
      setProfile(p);
      const challenges = await UserService.getDailyChallenges();
      setPendingChallenges(challenges.filter((c) => !c.completed).length);
    };
    load();
  }, []);

  return (
  <View style={styles.container}>
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.topBar}>
        {/* Labeled Challenge Chip */}
        <TouchableOpacity style={styles.topChip} onPress={onOpenChallenges} activeOpacity={0.8}>
          <MaterialCommunityIcons name="star-circle" size={18} color={Theme.colors.accent} />
          <Text style={styles.topChipLabel}>Challenges</Text>
          {pendingChallenges > 0 && (
            <View style={styles.topChipBadge}>
              <Text style={styles.topChipBadgeText}>{pendingChallenges}</Text>
            </View>
          )}
        </TouchableOpacity>

        {/* Labeled Profile Chip */}
        <TouchableOpacity style={styles.topChip} onPress={onOpenProfile} activeOpacity={0.8}>
          <Text style={styles.profileAvatarText}>{profile?.avatar ?? '👤'}</Text>
          <Text style={styles.topChipLabel}>Lv.{profile?.level ?? 1}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.header}>
        <Text style={styles.title}>Bagh-Chal</Text>
        <Text style={styles.subtitle}>बाघ चाल</Text>
        {/* Traditional Nepali geometric motif line */}
        <View style={styles.titlePatternLine}>
          <View style={styles.patternDot} />
          <View style={styles.patternLine} />
          <Text style={styles.patternDiamond}>❖</Text>
          <View style={styles.patternLine} />
          <View style={styles.patternDot} />
        </View>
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

      {/* Solid textMuted — not an opacity hack — so contrast stays at 4.6:1 regardless of surface */}
      <Text style={styles.footer}>Version 1.0.0</Text>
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
    paddingHorizontal: 24,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
  },
  topChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Theme.colors.surfaceCard,
    borderColor: Theme.colors.surfaceCardBorder,
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 6,
  },
  topChipLabel: {
    color: Theme.colors.textPrimary,
    fontSize: 13,
    fontWeight: '600',
  },
  topChipBadge: {
    backgroundColor: Theme.colors.danger,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  topChipBadgeText: {
    color: Theme.colors.textPrimary,
    fontSize: 10,
    fontWeight: 'bold',
  },
  profileAvatarText: {
    fontSize: 16,
  },
  header: {
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 28,
  },
  titlePatternLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
    marginBottom: 2,
    opacity: 0.6,
  },
  patternLine: {
    width: 32,
    height: 1,
    backgroundColor: Theme.colors.textSecondary,
  },
  patternDot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: Theme.colors.textSecondary,
  },
  patternDiamond: {
    color: Theme.colors.accent,
    fontSize: 10,
  },
  title: {
    fontSize: Theme.typography.titleSize,
    fontWeight: Theme.typography.fontWeightMedium,
    color: Theme.colors.textPrimary,
  },
  subtitle: {
    fontSize: Theme.typography.devanagariSize,
    fontWeight: Theme.typography.fontWeightMedium,
    color: Theme.colors.accent, // accent.600 — brand subtitle is a designed focal point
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
  // Structural card: same bg+border for ALL non-tiger menu items (goat, two-player, tutorial).
  // Visual differentiation comes from icon + label, not background color.
  menuButtonStructural: {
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
  iconWrapAccent: {
    // Tiger button — semi-transparent white so icon pops against gradient
    backgroundColor: 'rgba(255,255,255,0.22)',
  },
  iconWrapNeutral: {
    // Structural cards — subtle surface tint
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  menuTextWrap: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: Theme.colors.textPrimary,
  },
  menuSubtitle: {
    fontSize: 13,
    // Solid textSecondary — no opacity hack — so contrast is stable across any surface change
    color: Theme.colors.textSecondary,
    marginTop: 2,
  },
  footer: {
    textAlign: 'center',
    // Solid textMuted (#8C7260) — 4.6:1 contrast on surfaceBg.
    // Was: textSecondary + opacity:0.6 → drifts to ~2.7:1, fails WCAG AA.
    color: Theme.colors.textMuted,
    marginBottom: 24,
    fontSize: 12,
  },
});

export default HomeScreen;
