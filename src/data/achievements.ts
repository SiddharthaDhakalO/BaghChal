import { Achievement } from '../game-logic/types';

export const ACHIEVEMENTS: Achievement[] = [
  // First Steps
  {
    id: 'first_game',
    name: 'First Steps',
    description: 'Play your first game of Bagh-Chal',
    icon: '🎲',
    category: 'First Steps',
    requirement: 1,
    reward: 50
  },
  {
    id: 'first_win',
    name: 'Taste of Victory',
    description: 'Win your first game',
    icon: '🏆',
    category: 'First Steps',
    requirement: 1,
    reward: 100
  },
  {
    id: 'first_tiger_win',
    name: 'Apex Predator',
    description: 'Win a game playing as Tigers',
    icon: '🐅',
    category: 'First Steps',
    requirement: 1,
    reward: 100,
    designRewardId: 'tiger_snow' // Snow tiger unlock
  },
  {
    id: 'first_goat_win',
    name: 'Clever Herd',
    description: 'Win a game playing as Goats',
    icon: '🐐',
    category: 'First Steps',
    requirement: 1,
    reward: 100,
    designRewardId: 'goat_mountain' // Mountain goat unlock
  },

  // Milestones
  {
    id: 'win_5',
    name: 'Getting the Hang of It',
    description: 'Win 5 games in total',
    icon: '✋',
    category: 'Milestones',
    requirement: 5,
    reward: 250
  },
  {
    id: 'win_10',
    name: 'Seasoned Player',
    description: 'Win 10 games in total',
    icon: '⭐',
    category: 'Milestones',
    requirement: 10,
    reward: 500
  },
  {
    id: 'win_50',
    name: 'Bagh-Chal Master',
    description: 'Win 50 games in total',
    icon: '🌟',
    category: 'Milestones',
    requirement: 50,
    reward: 1500
  },
  {
    id: 'win_100',
    name: 'Grandmaster',
    description: 'Win 100 games in total',
    icon: '👑',
    category: 'Milestones',
    requirement: 100,
    reward: 5000
  },

  // Streaks
  {
    id: 'streak_3',
    name: 'On a Roll',
    description: 'Win 3 games in a row',
    icon: '🔥',
    category: 'Streaks',
    requirement: 3,
    reward: 300
  },
  {
    id: 'streak_5',
    name: 'Unstoppable',
    description: 'Win 5 games in a row',
    icon: '🌋',
    category: 'Streaks',
    requirement: 5,
    reward: 800
  },
  {
    id: 'streak_10',
    name: 'Legendary Streak',
    description: 'Win 10 games in a row',
    icon: '⚡',
    category: 'Streaks',
    requirement: 10,
    reward: 2000,
    designRewardId: 'goat_crystal' // Crystal goat unlock
  },

  // Mastery
  {
    id: 'beat_beginner',
    name: 'Baby Steps',
    description: 'Defeat the Beginner AI',
    icon: '🌱',
    category: 'Mastery',
    requirement: 1,
    reward: 100
  },
  {
    id: 'beat_easy',
    name: 'Warming Up',
    description: 'Defeat the Easy AI',
    icon: '📘',
    category: 'Mastery',
    requirement: 1,
    reward: 150
  },
  {
    id: 'beat_medium',
    name: 'Challenger',
    description: 'Defeat the Medium AI',
    icon: '⚔️',
    category: 'Mastery',
    requirement: 1,
    reward: 300
  },
  {
    id: 'beat_hard',
    name: 'Tough Cookie',
    description: 'Defeat the Hard AI',
    icon: '🔥',
    category: 'Mastery',
    requirement: 1,
    reward: 500
  },
  {
    id: 'beat_pro',
    name: 'The Boss',
    description: 'Defeat the Pro AI',
    icon: '🧿',
    category: 'Mastery',
    requirement: 1,
    reward: 1000,
    designRewardId: 'tiger_golden' // Golden tiger unlock
  },
  {
    id: 'tiger_master',
    name: 'Master of the Hunt',
    description: 'Win 20 games as Tigers',
    icon: '🐾',
    category: 'Mastery',
    requirement: 20,
    reward: 1000,
    designRewardId: 'tiger_shadow' // Shadow tiger unlock
  },
  {
    id: 'goat_master',
    name: 'Master of the Trap',
    description: 'Win 20 games as Goats',
    icon: '🌿',
    category: 'Mastery',
    requirement: 20,
    reward: 1000,
    designRewardId: 'goat_rainbow' // Rainbow goat unlock
  },

  // Special
  {
    id: 'perfect_tiger',
    name: 'Flawless Hunt',
    description: 'Win as Tigers without a single Goat being placed (Very rare!) or simply win in under 15 moves',
    icon: '🎯',
    category: 'Special',
    requirement: 1,
    reward: 500
  },
  {
    id: 'perfect_goat',
    name: 'Iron Wall',
    description: 'Win as Goats without losing a single goat',
    icon: '🛡️',
    category: 'Special',
    requirement: 1,
    reward: 800
  },
  {
    id: 'speed_demon',
    name: 'Speed Demon',
    description: 'Win a game in under 2 minutes',
    icon: '⏱️',
    category: 'Special',
    requirement: 1,
    reward: 400
  },
  {
    id: 'marathoner',
    name: 'Marathoner',
    description: 'Play 100 games',
    icon: '🏃',
    category: 'Special',
    requirement: 100,
    reward: 1000
  }
];
