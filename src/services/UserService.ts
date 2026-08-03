import StorageService, { StorageKeys } from './StorageService';
import AuthService from './AuthService';
import { 
  AchievementState, 
  ChallengeState, 
  GameResult, 
  UserProfile, 
  UserStats 
} from '../game-logic/types';
import { ACHIEVEMENTS } from '../data/achievements';
import { PIECE_DESIGNS } from '../data/pieceDesigns';
import { BOARD_DESIGNS } from '../data/boardDesigns';
import { CHALLENGE_TEMPLATES } from '../data/challenges';

const INITIAL_STATS: UserStats = {
  totalGames: 0,
  gamesWon: 0,
  gamesLost: 0,
  winStreak: 0,
  bestWinStreak: 0,
  totalPlayTime: 0,
  averageGameTime: 0,
  fastestWin: 999999,
  tigerGames: 0,
  tigerWins: 0,
  goatsCaptured: 0,
  goatGames: 0,
  goatWins: 0,
  tigersTrapped: 0,
  aiWins: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
};

class UserService {
  // Stats
  async getStats(): Promise<UserStats> {
    const user = AuthService.getCurrentUser();
    if (!user) return INITIAL_STATS;
    const stats = await StorageService.getItem<UserStats>(`${StorageKeys.STATS}_${user.username}`);
    return stats || { ...INITIAL_STATS };
  }

  async updateStats(stats: UserStats): Promise<void> {
    const user = AuthService.getCurrentUser();
    if (!user) return;
    await StorageService.saveItem(`${StorageKeys.STATS}_${user.username}`, stats);
  }

  // Profile
  async getProfile(): Promise<UserProfile | null> {
    return AuthService.getCurrentUser();
  }

  async updateProfile(profile: UserProfile): Promise<void> {
    await StorageService.saveItem(StorageKeys.CURRENT_PROFILE, profile);
    await StorageService.saveItem(`${StorageKeys.USER_PREFIX}${profile.username}`, profile);
  }

  // Game History
  async getGameHistory(): Promise<GameResult[]> {
    const user = AuthService.getCurrentUser();
    if (!user) return [];
    const history = await StorageService.getItem<GameResult[]>(`${StorageKeys.RESULTS}_${user.username}`);
    return history || [];
  }

  async saveGameHistory(result: GameResult): Promise<void> {
    const user = AuthService.getCurrentUser();
    if (!user) return;
    const key = `${StorageKeys.RESULTS}_${user.username}`;
    let history = await StorageService.getItem<GameResult[]>(key) || [];
    history.unshift(result); // Add to beginning
    if (history.length > 50) {
      history = history.slice(0, 50); // Keep last 50
    }
    await StorageService.saveItem(key, history);
  }

  // Achievements
  async getAchievements(): Promise<AchievementState[]> {
    const user = AuthService.getCurrentUser();
    if (!user) return [];
    const states = await StorageService.getItem<Record<string, AchievementState>>(`${StorageKeys.ACHIEVEMENTS}_${user.username}`);
    
    // Initialize if empty
    const result: AchievementState[] = [];
    for (const ach of ACHIEVEMENTS) {
      if (states && states[ach.id]) {
        result.push(states[ach.id]);
      } else {
        result.push({ id: ach.id, unlocked: false, progress: 0 });
      }
    }
    return result;
  }

  async unlockAchievement(id: string): Promise<boolean> {
    const user = await this.getProfile();
    if (!user) return false;
    
    const key = `${StorageKeys.ACHIEVEMENTS}_${user.username}`;
    const states = await StorageService.getItem<Record<string, AchievementState>>(key) || {};
    
    if (states[id] && states[id].unlocked) {
      return false; // Already unlocked
    }

    const ach = ACHIEVEMENTS.find(a => a.id === id);
    if (!ach) return false;

    states[id] = {
      id,
      unlocked: true,
      unlockedAt: Date.now(),
      progress: ach.requirement
    };

    await StorageService.saveItem(key, states);
    
    // Grant XP
    await this.addXP(ach.reward);

    // Grant Design if applicable
    if (ach.designRewardId) {
      await this.unlockPieceDesign(ach.designRewardId);
    }

    return true;
  }

  async updateAchievementProgress(id: string, progress: number): Promise<boolean> {
    const user = await this.getProfile();
    if (!user) return false;
    
    const key = `${StorageKeys.ACHIEVEMENTS}_${user.username}`;
    const states = await StorageService.getItem<Record<string, AchievementState>>(key) || {};
    
    if (states[id] && states[id].unlocked) return false;

    const ach = ACHIEVEMENTS.find(a => a.id === id);
    if (!ach) return false;

    states[id] = states[id] || { id, unlocked: false, progress: 0 };
    states[id].progress = Math.min(progress, ach.requirement);

    let justUnlocked = false;
    if (states[id].progress >= ach.requirement) {
      states[id].unlocked = true;
      states[id].unlockedAt = Date.now();
      justUnlocked = true;
      
      // We don't await addXP here to avoid deep nesting, handled below
    }

    await StorageService.saveItem(key, states);
    
    if (justUnlocked) {
      await this.addXP(ach.reward);
      if (ach.designRewardId) {
        await this.unlockPieceDesign(ach.designRewardId);
      }
    }

    return justUnlocked;
  }

  // XP & Leveling
  async addXP(amount: number): Promise<boolean> {
    const user = await this.getProfile();
    if (!user) return false;

    user.xp += amount;
    
    // Check level up
    let leveledUp = false;
    let nextLevelXP = user.level * 100; // Formula: 100 * level
    
    while (user.xp >= nextLevelXP) {
      user.xp -= nextLevelXP;
      user.level += 1;
      nextLevelXP = user.level * 100;
      leveledUp = true;

      // Check level-based piece design unlocks
      const pieceUnlocks = PIECE_DESIGNS.filter(d =>
        d.unlockRequirement && d.unlockRequirement.includes(`Level ${user.level}`)
      );
      for (const unlock of pieceUnlocks) {
        await this.unlockPieceDesign(unlock.id);
      }

      // Check level-based board design unlocks
      const boardUnlocks = BOARD_DESIGNS.filter(d =>
        d.unlockRequirement && d.unlockRequirement.includes(`Level ${user.level}`)
      );
      for (const unlock of boardUnlocks) {
        await this.unlockBoardDesign(unlock.id);
      }
    }

    await this.updateProfile(user);
    return leveledUp;
  }

  // Piece Designs
  async getUnlockedDesigns(): Promise<string[]> {
    const user = AuthService.getCurrentUser();
    if (!user) return ['tiger_classic', 'goat_classic'];
    
    const key = `${StorageKeys.DESIGNS}_${user.username}`;
    const designs = await StorageService.getItem<string[]>(key);
    
    if (!designs) {
      const initial = ['tiger_classic', 'goat_classic'];
      await StorageService.saveItem(key, initial);
      return initial;
    }
    return designs;
  }

  async unlockPieceDesign(id: string): Promise<void> {
    const user = AuthService.getCurrentUser();
    if (!user) return;
    
    const key = `${StorageKeys.DESIGNS}_${user.username}`;
    const designs = await this.getUnlockedDesigns();
    
    if (!designs.includes(id)) {
      designs.push(id);
      await StorageService.saveItem(key, designs);
    }
  }

  async getSelectedDesigns(): Promise<{ tiger: string, goat: string }> {
    const user = AuthService.getCurrentUser();
    if (!user) return { tiger: 'tiger_classic', goat: 'goat_classic' };
    
    const key = `${StorageKeys.SELECTED_DESIGNS}_${user.username}`;
    const selected = await StorageService.getItem<{ tiger: string, goat: string }>(key);
    
    return selected || { tiger: 'tiger_classic', goat: 'goat_classic' };
  }

  async setSelectedDesigns(tiger: string, goat: string): Promise<void> {
    const user = AuthService.getCurrentUser();
    if (!user) return;
    
    const key = `${StorageKeys.SELECTED_DESIGNS}_${user.username}`;
    await StorageService.saveItem(key, { tiger, goat });
  }

  // Board Designs
  async getUnlockedBoardDesigns(): Promise<string[]> {
    const user = AuthService.getCurrentUser();
    if (!user) return ['board_classic'];

    const key = `${StorageKeys.BOARD_DESIGNS}_${user.username}`;
    const designs = await StorageService.getItem<string[]>(key);

    if (!designs) {
      const initial = ['board_classic'];
      await StorageService.saveItem(key, initial);
      return initial;
    }
    return designs;
  }

  async unlockBoardDesign(id: string): Promise<void> {
    const user = AuthService.getCurrentUser();
    if (!user) return;

    const key = `${StorageKeys.BOARD_DESIGNS}_${user.username}`;
    const designs = await this.getUnlockedBoardDesigns();

    if (!designs.includes(id)) {
      designs.push(id);
      await StorageService.saveItem(key, designs);
    }
  }

  async getSelectedBoardDesign(): Promise<string> {
    const user = AuthService.getCurrentUser();
    if (!user) return 'board_classic';

    const key = `${StorageKeys.SELECTED_BOARD}_${user.username}`;
    const selected = await StorageService.getItem<string>(key);
    return selected || 'board_classic';
  }

  async setSelectedBoardDesign(id: string): Promise<void> {
    const user = AuthService.getCurrentUser();
    if (!user) return;

    const key = `${StorageKeys.SELECTED_BOARD}_${user.username}`;
    await StorageService.saveItem(key, id);
  }

  // Daily Challenges
  private getMidnightTimestamp(): number {
    const d = new Date();
    d.setHours(24, 0, 0, 0);
    return d.getTime();
  }

  async getDailyChallenges(): Promise<ChallengeState[]> {
    const user = AuthService.getCurrentUser();
    if (!user) return [];
    
    const key = `${StorageKeys.CHALLENGES}_${user.username}`;
    let states = await StorageService.getItem<ChallengeState[]>(key);
    
    const now = Date.now();
    
    // Generate new challenges if empty or expired
    if (!states || states.length === 0 || states[0].expiresAt < now) {
      // Pick 1 easy, 1 medium, 1 hard randomly
      const easy = CHALLENGE_TEMPLATES.filter(c => c.difficulty === 'Easy');
      const medium = CHALLENGE_TEMPLATES.filter(c => c.difficulty === 'Medium');
      const hard = CHALLENGE_TEMPLATES.filter(c => c.difficulty === 'Hard');
      
      const p1 = easy[Math.floor(Math.random() * easy.length)];
      const p2 = medium[Math.floor(Math.random() * medium.length)];
      const p3 = hard[Math.floor(Math.random() * hard.length)];
      
      const expiresAt = this.getMidnightTimestamp();
      
      states = [
        { id: p1.id, progress: 0, completed: false, expiresAt },
        { id: p2.id, progress: 0, completed: false, expiresAt },
        { id: p3.id, progress: 0, completed: false, expiresAt },
      ];
      
      await StorageService.saveItem(key, states);
    }
    
    return states;
  }

  async processChallenges(result: GameResult, stats: UserStats): Promise<number> {
    // Returns XP gained from completing challenges
    const states = await this.getDailyChallenges();
    let totalXpGained = 0;
    let updated = false;

    for (const state of states) {
      if (state.completed) continue;

      const template = CHALLENGE_TEMPLATES.find(t => t.id === state.id);
      if (!template) continue;

      let progressIncrement = 0;
      let setAbsoluteProgress = -1;

      switch (template.type) {
        case 'WIN_AI':
          if (result.winner === result.playerRole && result.aiDifficulty && result.aiDifficulty >= (template.difficultyRequirement || 1)) {
            progressIncrement = 1;
          }
          break;
        case 'CAPTURE':
          if (result.playerRole === 'TIGER') {
            setAbsoluteProgress = Math.max(state.progress, result.goatsCaptured);
          }
          break;
        case 'PLAY_AS':
          if (result.playerRole === template.roleRequirement) {
            progressIncrement = 1;
          }
          break;
        case 'SPEED':
          if (result.winner === result.playerRole && result.duration <= template.targetValue) {
            progressIncrement = 1;
          }
          break;
        case 'WIN_STREAK':
          setAbsoluteProgress = stats.winStreak;
          break;
        case 'MOVES':
          if (result.winner === result.playerRole && result.moves <= template.targetValue) {
            progressIncrement = 1;
          }
          break;
        case 'PERFECT':
          if (result.winner === result.playerRole) {
            if (result.playerRole === 'TIGER' && result.moves < 15) progressIncrement = 1;
            if (result.playerRole === 'GOAT' && result.goatsCaptured === 0) progressIncrement = 1;
          }
          break;
      }

      if (progressIncrement > 0) {
        state.progress += progressIncrement;
        updated = true;
      } else if (setAbsoluteProgress >= 0 && setAbsoluteProgress !== state.progress) {
        state.progress = setAbsoluteProgress;
        updated = true;
      }

      if (state.progress >= template.targetValue && !state.completed) {
        state.progress = template.targetValue;
        state.completed = true;
        totalXpGained += template.xpReward;
        updated = true;
      }
    }

    if (updated) {
      const user = AuthService.getCurrentUser();
      if (user) {
        await StorageService.saveItem(`${StorageKeys.CHALLENGES}_${user.username}`, states);
      }
    }

    return totalXpGained;
  }


  // Main Game End Handler
  async recordGameResult(result: GameResult): Promise<{ xpGained: number, leveledUp: boolean, unlockedAchievements: string[] }> {
    const user = await this.getProfile();
    if (!user) return { xpGained: 0, leveledUp: false, unlockedAchievements: [] };

    const stats = await this.getStats();
    let xpGained = 0;
    const unlockedAchievements: string[] = [];
    const isWin = result.winner === result.playerRole && result.winner !== null;

    // 1. Update Basic Stats
    stats.totalGames += 1;
    stats.totalPlayTime += result.duration;
    stats.averageGameTime = Math.floor(stats.totalPlayTime / stats.totalGames);

    if (result.playerRole === 'TIGER') {
      stats.tigerGames += 1;
      stats.goatsCaptured += result.goatsCaptured;
      if (isWin) stats.tigerWins += 1;
    } else if (result.playerRole === 'GOAT') {
      stats.goatGames += 1;
      if (isWin) {
        stats.goatWins += 1;
        // Approximation: if goat wins, all tigers are trapped.
        stats.tigersTrapped += 4; 
      }
    }

    if (isWin) {
      stats.gamesWon += 1;
      stats.winStreak += 1;
      stats.bestWinStreak = Math.max(stats.bestWinStreak, stats.winStreak);
      stats.fastestWin = Math.min(stats.fastestWin, result.duration);
      if (result.aiDifficulty) {
        stats.aiWins[result.aiDifficulty as keyof typeof stats.aiWins] += 1;
      }
    } else if (result.winner !== null) { // Not a tie/local game where player role is null
      stats.gamesLost += 1;
      stats.winStreak = 0;
    }

    await this.updateStats(stats);
    await this.saveGameHistory(result);

    // 2. Base XP Calculation
    xpGained += 50; // Base for playing
    if (isWin) {
      xpGained += 50; // Win bonus
      
      // Difficulty multiplier
      if (result.aiDifficulty === 2) xpGained = Math.floor(xpGained * 1.5);
      if (result.aiDifficulty === 3) xpGained *= 2;
      if (result.aiDifficulty === 4) xpGained *= 3;
      if (result.aiDifficulty === 5) xpGained *= 5;

      // Speed bonus
      if (result.duration < 120) xpGained += 25;
    }

    // 3. Process Challenges
    const challengeXp = await this.processChallenges(result, stats);
    xpGained += challengeXp;

    // 4. Check Achievements
    const checkAch = async (id: string, condition: boolean, progress?: number) => {
      if (condition) {
        const unlocked = await (progress !== undefined 
            ? this.updateAchievementProgress(id, progress) 
            : this.unlockAchievement(id));
        if (unlocked) {
          unlockedAchievements.push(id);
        }
      }
    };

    await checkAch('first_game', true);
    await checkAch('first_win', isWin);
    await checkAch('first_tiger_win', isWin && result.playerRole === 'TIGER');
    await checkAch('first_goat_win', isWin && result.playerRole === 'GOAT');
    
    await checkAch('win_5', isWin, stats.gamesWon);
    await checkAch('win_10', isWin, stats.gamesWon);
    await checkAch('win_50', isWin, stats.gamesWon);
    await checkAch('win_100', isWin, stats.gamesWon);
    
    await checkAch('streak_3', isWin, stats.winStreak);
    await checkAch('streak_5', isWin, stats.winStreak);
    await checkAch('streak_10', isWin, stats.winStreak);

    if (isWin && result.aiDifficulty) {
      if (result.aiDifficulty >= 1) await checkAch('beat_beginner', true);
      if (result.aiDifficulty >= 2) await checkAch('beat_easy', true);
      if (result.aiDifficulty >= 3) await checkAch('beat_medium', true);
      if (result.aiDifficulty >= 4) await checkAch('beat_hard', true);
      if (result.aiDifficulty >= 5) await checkAch('beat_pro', true);
    }

    await checkAch('tiger_master', isWin && result.playerRole === 'TIGER', stats.tigerWins);
    await checkAch('goat_master', isWin && result.playerRole === 'GOAT', stats.goatWins);

    await checkAch('perfect_tiger', isWin && result.playerRole === 'TIGER' && result.moves < 15);
    await checkAch('perfect_goat', isWin && result.playerRole === 'GOAT' && result.goatsCaptured === 0);
    await checkAch('speed_demon', isWin && result.duration < 120);
    await checkAch('marathoner', true, stats.totalGames);
    
    // Rare Design checks based on stats that aren't tied directly to single achievements
    if (stats.goatsCaptured >= 100) await this.unlockPieceDesign('tiger_blood');
    if (stats.tigersTrapped >= 100) await this.unlockPieceDesign('goat_king');

    // 5. Apply XP & Check Level up
    const leveledUp = await this.addXP(xpGained);

    return { xpGained, leveledUp, unlockedAchievements };
  }
}

export default new UserService();
