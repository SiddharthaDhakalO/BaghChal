import StorageService, { StorageKeys } from './StorageService';
import { UserProfile } from '../game-logic/types';

class AuthService {
  private currentUser: UserProfile | null = null;

  async isAuthenticated(): Promise<boolean> {
    const token = await StorageService.getItem<string>(StorageKeys.AUTH);
    if (token) {
      const user = await StorageService.getItem<UserProfile>(StorageKeys.CURRENT_PROFILE);
      if (user) {
        this.currentUser = user;
        // Update last login
        user.lastLogin = Date.now();
        await StorageService.saveItem(StorageKeys.CURRENT_PROFILE, user);
        await StorageService.saveItem(`${StorageKeys.USER_PREFIX}${user.username}`, user);
        return true;
      }
    }
    return false;
  }

  async login(username: string, password?: string): Promise<boolean> {
    // Accept any password for dummy auth
    const user = await StorageService.getItem<UserProfile>(`${StorageKeys.USER_PREFIX}${username}`);
    
    if (user) {
      this.currentUser = user;
      user.lastLogin = Date.now();
      await StorageService.saveItem(StorageKeys.AUTH, 'dummy_token_123');
      await StorageService.saveItem(StorageKeys.CURRENT_PROFILE, user);
      await StorageService.saveItem(`${StorageKeys.USER_PREFIX}${username}`, user);
      return true;
    }
    
    // Auto-register if not found (fallback to allow simple login)
    return this.register(username);
  }

  async register(username: string, email?: string, password?: string): Promise<boolean> {
    const avatars = ['👤', '👨', '👩', '🧑', '👦', '👧', '🧔', '👱'];
    const randomAvatar = avatars[Math.floor(Math.random() * avatars.length)];
    
    const newUser: UserProfile = {
      id: `user_${Date.now()}`,
      username,
      email,
      avatar: randomAvatar,
      level: 1,
      xp: 0,
      createdAt: Date.now(),
      lastLogin: Date.now()
    };

    this.currentUser = newUser;
    await StorageService.saveItem(StorageKeys.AUTH, 'dummy_token_123');
    await StorageService.saveItem(StorageKeys.CURRENT_PROFILE, newUser);
    await StorageService.saveItem(`${StorageKeys.USER_PREFIX}${username}`, newUser);
    
    // Initialize stats, achievements, etc for this user (will be handled by UserService later)
    return true;
  }

  async logout(): Promise<void> {
    this.currentUser = null;
    await StorageService.removeItem(StorageKeys.AUTH);
    await StorageService.removeItem(StorageKeys.CURRENT_PROFILE);
    // Note: We don't clear the user's specific prefix, just the current session
  }

  getCurrentUser(): UserProfile | null {
    return this.currentUser;
  }
}

export default new AuthService();
