import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import UserService from '../services/UserService';
import { Achievement, AchievementState } from '../game-logic/types';
import { ACHIEVEMENTS } from '../data/achievements';
import { AchievementCard } from '../components/AchievementCard';
import { Theme } from '../theme';

interface AchievementsScreenProps {
  onBack: () => void;
}

type Category = 'All' | 'First Steps' | 'Milestones' | 'Streaks' | 'Mastery' | 'Special';

const CATEGORIES: Category[] = ['All', 'First Steps', 'Milestones', 'Streaks', 'Mastery', 'Special'];

const AchievementsScreen: React.FC<AchievementsScreenProps> = ({ onBack }) => {
  const [states, setStates] = useState<Record<string, AchievementState>>({});
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<Category>('All');

  useEffect(() => {
    const load = async () => {
      const achStates = await UserService.getAchievements();
      const stateMap: Record<string, AchievementState> = {};
      achStates.forEach(s => stateMap[s.id] = s);
      setStates(stateMap);
      setLoading(false);
    };
    load();
  }, []);

  const filteredAchievements = ACHIEVEMENTS.filter(a => 
    activeCategory === 'All' || a.category === activeCategory
  );

  const unlockedCount = Object.values(states).filter(s => s.unlocked).length;
  const totalCount = ACHIEVEMENTS.length;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} hitSlop={12} style={styles.backButton}>
          <Text style={styles.headerAction}>‹ Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Achievements</Text>
        <View style={styles.headerRight}>
          <Text style={styles.progressText}>{unlockedCount}/{totalCount}</Text>
        </View>
      </View>

      <View style={styles.categories}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoriesContent}>
          {CATEGORIES.map(cat => (
            <TouchableOpacity 
              key={cat} 
              style={[styles.categoryTab, activeCategory === cat && styles.categoryTabActive]}
              onPress={() => setActiveCategory(cat)}
            >
              <Text style={[styles.categoryText, activeCategory === cat && styles.categoryTextActive]}>
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={Theme.colors.accent} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.list}>
          {filteredAchievements.map(ach => (
            <AchievementCard 
              key={ach.id} 
              achievement={ach} 
              state={states[ach.id] || { id: ach.id, unlocked: false, progress: 0 }} 
            />
          ))}
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    width: 60,
  },
  headerAction: {
    color: Theme.colors.textPrimary,
    fontSize: 16,
  },
  title: {
    fontSize: Theme.typography.typeScale.screenTitle.fontSize,
    fontWeight: Theme.typography.typeScale.screenTitle.fontWeight,
    color: Theme.colors.textPrimary,
  },
  headerRight: {
    width: 60,
    alignItems: 'flex-end',
  },
  progressText: {
    color: Theme.colors.accent,
    fontWeight: 'bold',
  },
  categories: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Theme.colors.surfaceCardBorder,
  },
  categoriesContent: {
    paddingHorizontal: 16,
    gap: 8,
  },
  categoryTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  categoryTabActive: {
    backgroundColor: Theme.colors.accent,
  },
  categoryText: {
    color: Theme.colors.textSecondary,
    fontWeight: '600',
  },
  categoryTextActive: {
    color: Theme.colors.background,
  },
  list: {
    padding: 16,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  }
});

export default AchievementsScreen;
