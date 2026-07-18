import { PieceDesign } from '../game-logic/types';

export const PIECE_DESIGNS: PieceDesign[] = [
  // Tigers
  {
    id: 'tiger_classic',
    name: 'Classic Tiger',
    description: 'The traditional orange and black striped predator.',
    category: 'TIGER',
    rarity: 'Common',
    color: '#FF6B35',
    emoji: '🐯',
    gradient: ['#FF6B35', '#E85D04']
  },
  {
    id: 'tiger_snow',
    name: 'Snow Leopard',
    description: 'A ghost of the mountains. Unlocked by winning your first game as a tiger.',
    category: 'TIGER',
    rarity: 'Rare',
    unlockRequirement: 'Win 1 game as Tigers',
    color: '#E2E8F0',
    emoji: '🐅',
    gradient: ['#F8FAFC', '#CBD5E1']
  },
  {
    id: 'tiger_shadow',
    name: 'Shadow Cat',
    description: 'Strikes from the darkness. Unlocked by winning 20 games as a tiger.',
    category: 'TIGER',
    rarity: 'Epic',
    unlockRequirement: 'Win 20 games as Tigers',
    color: '#1E293B',
    emoji: '🐈‍⬛',
    gradient: ['#334155', '#0F172A']
  },
  {
    id: 'tiger_golden',
    name: 'Golden Emperor',
    description: 'The king of the jungle. Unlocked by defeating the Pro AI.',
    category: 'TIGER',
    rarity: 'Legendary',
    unlockRequirement: 'Defeat Pro AI',
    color: '#F59E0B',
    emoji: '👑',
    gradient: ['#FBBF24', '#D97706']
  },
  {
    id: 'tiger_neon',
    name: 'Cyber Tiger',
    description: 'From the future. Unlocked at Level 10.',
    category: 'TIGER',
    rarity: 'Epic',
    unlockRequirement: 'Reach Level 10',
    color: '#D946EF',
    emoji: '⚡',
    gradient: ['#D946EF', '#06B6D4']
  },
  {
    id: 'tiger_fire',
    name: 'Flame Beast',
    description: 'Burns with passion. Unlocked at Level 20.',
    category: 'TIGER',
    rarity: 'Legendary',
    unlockRequirement: 'Reach Level 20',
    color: '#EF4444',
    emoji: '🔥',
    gradient: ['#F87171', '#B91C1C']
  },
  {
    id: 'tiger_mystic',
    name: 'Mystic Spirit',
    description: 'Ethereal and magical. Unlocked at Level 30.',
    category: 'TIGER',
    rarity: 'Epic',
    unlockRequirement: 'Reach Level 30',
    color: '#8B5CF6',
    emoji: '🔮',
    gradient: ['#A78BFA', '#6D28D9']
  },
  {
    id: 'tiger_nature',
    name: 'Jungle Guardian',
    description: 'One with nature.',
    category: 'TIGER',
    rarity: 'Rare',
    unlockRequirement: 'Reach Level 5',
    color: '#10B981',
    emoji: '🍃',
    gradient: ['#34D399', '#047857']
  },
  {
    id: 'tiger_blood',
    name: 'Bloodfang',
    description: 'A fierce red predator.',
    category: 'TIGER',
    rarity: 'Epic',
    unlockRequirement: 'Capture 100 Goats Total',
    color: '#991B1B',
    emoji: '🩸',
    gradient: ['#DC2626', '#7F1D1D']
  },
  {
    id: 'tiger_crystal',
    name: 'Diamond Claw',
    description: 'Unbreakable.',
    category: 'TIGER',
    rarity: 'Legendary',
    unlockRequirement: 'Reach Level 50',
    color: '#38BDF8',
    emoji: '💎',
    gradient: ['#7DD3FC', '#0369A1']
  },

  // Goats
  {
    id: 'goat_classic',
    name: 'Classic Goat',
    description: 'The reliable white farm goat.',
    category: 'GOAT',
    rarity: 'Common',
    color: '#F8FAFC',
    emoji: '🐐',
    gradient: ['#FFFFFF', '#E2E8F0']
  },
  {
    id: 'goat_mountain',
    name: 'Mountain Llama',
    description: 'Used to high altitudes. Unlocked by winning your first game as goats.',
    category: 'GOAT',
    rarity: 'Rare',
    unlockRequirement: 'Win 1 game as Goats',
    color: '#8B5E3C',
    emoji: '🦙',
    gradient: ['#A67C52', '#5C3A21']
  },
  {
    id: 'goat_rainbow',
    name: 'Prismatic Ram',
    description: 'Colorful and evasive. Unlocked by winning 20 games as a goat.',
    category: 'GOAT',
    rarity: 'Epic',
    unlockRequirement: 'Win 20 games as Goats',
    color: '#EC4899',
    emoji: '🌈',
    gradient: ['#3B82F6', '#EC4899', '#F59E0B'] // Just a representation, CSS gradient handles this
  },
  {
    id: 'goat_crystal',
    name: 'Ice Weaver',
    description: 'Cold and calculating. Unlocked by achieving a 10 win streak.',
    category: 'GOAT',
    rarity: 'Legendary',
    unlockRequirement: 'Win 10 games in a row',
    color: '#60A5FA',
    emoji: '🧊',
    gradient: ['#93C5FD', '#2563EB']
  },
  {
    id: 'goat_golden',
    name: 'Golden Fleece',
    description: 'A mythical prize. Unlocked at Level 15.',
    category: 'GOAT',
    rarity: 'Epic',
    unlockRequirement: 'Reach Level 15',
    color: '#FCD34D',
    emoji: '✨',
    gradient: ['#FDE68A', '#D97706']
  },
  {
    id: 'goat_shadow',
    name: 'Night Grazer',
    description: 'Hard to spot in the dark. Unlocked at Level 25.',
    category: 'GOAT',
    rarity: 'Epic',
    unlockRequirement: 'Reach Level 25',
    color: '#475569',
    emoji: '🦇',
    gradient: ['#64748B', '#1E293B']
  },
  {
    id: 'goat_fire',
    name: 'Ember Horn',
    description: 'Hot to the touch.',
    category: 'GOAT',
    rarity: 'Rare',
    unlockRequirement: 'Reach Level 5',
    color: '#FB923C',
    emoji: '☄️',
    gradient: ['#FDBA74', '#C2410C']
  },
  {
    id: 'goat_bot',
    name: 'Mecha-Goat',
    description: 'Programmed to survive.',
    category: 'GOAT',
    rarity: 'Legendary',
    unlockRequirement: 'Reach Level 40',
    color: '#9CA3AF',
    emoji: '🤖',
    gradient: ['#D1D5DB', '#4B5563']
  },
  {
    id: 'goat_king',
    name: 'Ram King',
    description: 'Leads the herd.',
    category: 'GOAT',
    rarity: 'Epic',
    unlockRequirement: 'Trap 100 Tigers Total',
    color: '#84CC16',
    emoji: '🐏',
    gradient: ['#A3E635', '#4D7C0F']
  },
  {
    id: 'goat_alien',
    name: 'Space Sheep',
    description: 'Out of this world.',
    category: 'GOAT',
    rarity: 'Legendary',
    unlockRequirement: 'Reach Level 50',
    color: '#14B8A6',
    emoji: '🛸',
    gradient: ['#2DD4BF', '#0F766E']
  }
];
