export type PieceType = 'TIGER' | 'GOAT' | null;
export type Player = 'TIGER' | 'GOAT';
export type GamePhase = 'PLACEMENT' | 'MOVEMENT';
export type GameMode = 'AI_GOAT' | 'AI_TIGER' | 'LOCAL';
export type AIDifficulty = 1 | 2 | 3 | 4 | 5;

export interface DifficultyConfig {
  /** Minimax depth during placement phase */
  placementDepth: number;
  /** Minimax depth during movement phase */
  movementDepth: number;
  /** Probability (0-1) of picking a random legal move instead of the best */
  randomChance: number;
  /** Display label */
  label: string;
  /** Emoji for the UI */
  emoji: string;
  /** Short description */
  description: string;
}

export const DIFFICULTY_CONFIG: Record<AIDifficulty, DifficultyConfig> = {
  1: {
    placementDepth: 1,
    movementDepth: 1,
    randomChance: 0.4,
    label: 'Beginner',
    emoji: '🌱',
    description: 'Makes lots of mistakes, great for learning',
  },
  2: {
    placementDepth: 2,
    movementDepth: 2,
    randomChance: 0.2,
    label: 'Easy',
    emoji: '📘',
    description: 'Decent moves but still beatable',
  },
  3: {
    placementDepth: 3,
    movementDepth: 3,
    randomChance: 0.08,
    label: 'Medium',
    emoji: '⚔️',
    description: 'A solid challenge for most players',
  },
  4: {
    placementDepth: 3,
    movementDepth: 5,
    randomChance: 0,
    label: 'Hard',
    emoji: '🔥',
    description: 'Deep search, no mistakes',
  },
  5: {
    placementDepth: 4,
    movementDepth: 6,
    randomChance: 0,
    label: 'Pro',
    emoji: '🏆',
    description: 'Maximum strength, always optimal play',
  },
};

export interface Move {
  /** null = goat placement */
  from: number | null;
  to: number;
  /** index of the captured goat, if this move is a tiger jump */
  captured?: number;
}

export interface GameState {
  /** 25 intersection points, row-major on a 5x5 grid */
  board: PieceType[];
  turn: Player;
  phase: GamePhase;
  goatsPlaced: number;
  goatsCaptured: number;
  winner: Player | null;
  moveHistory: Move[];
}

export const TOTAL_GOATS = 20;
export const GOATS_TO_WIN = 5;

// --- META-GAME TYPES ---

export interface UserProfile {
  id: string;
  username: string;
  email?: string;
  avatar: string;
  level: number;
  xp: number;
  createdAt: number;
  lastLogin: number;
}

export interface UserStats {
  totalGames: number;
  gamesWon: number;
  gamesLost: number;
  winStreak: number;
  bestWinStreak: number;
  totalPlayTime: number; // in seconds
  averageGameTime: number; // in seconds
  fastestWin: number; // in seconds
  tigerGames: number;
  tigerWins: number;
  goatsCaptured: number;
  goatGames: number;
  goatWins: number;
  tigersTrapped: number;
  aiWins: {
    1: number;
    2: number;
    3: number;
    4: number;
    5: number;
  };
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: 'First Steps' | 'Milestones' | 'Streaks' | 'Mastery' | 'Special';
  requirement: number;
  reward: number; // XP
  designRewardId?: string;
}

export interface AchievementState {
  id: string;
  unlocked: boolean;
  unlockedAt?: number;
  progress: number;
}

export interface PieceDesign {
  id: string;
  name: string;
  description: string;
  category: 'TIGER' | 'GOAT';
  rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary';
  unlockRequirement?: string;
  color: string;
  gradient?: [string, string, ...string[]];
  emoji?: string;
}

export interface BoardDesign {
  id: string;
  name: string;
  description: string;
  rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary';
  unlockRequirement?: string;
  boardColor: string;
  lineColor: string;
  dotColor: string;
  accentColor: string;
}

export interface GameResult {
  winner: Player | null;
  playerRole: Player | null; // null if LOCAL
  aiDifficulty?: AIDifficulty;
  moves: number;
  duration: number; // in seconds
  goatsCaptured: number;
  timestamp: number;
}

export interface DailyChallenge {
  id: string;
  title: string;
  description: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  type: 'WIN_AI' | 'CAPTURE' | 'SPEED' | 'MOVES' | 'WIN_STREAK' | 'PLAY_AS' | 'PERFECT';
  targetValue: number;
  xpReward: number;
  difficultyRequirement?: AIDifficulty;
  roleRequirement?: Player;
}

export interface ChallengeState {
  id: string; // references DailyChallenge.id
  progress: number;
  completed: boolean;
  expiresAt: number;
}
