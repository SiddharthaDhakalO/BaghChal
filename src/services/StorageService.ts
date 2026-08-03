import AsyncStorage from '@react-native-async-storage/async-storage';

export const StorageKeys = {
  AUTH: '@baghchal_auth',
  USER_PREFIX: '@baghchal_user_',
  CURRENT_PROFILE: '@baghchal_profile',
  STATS: '@baghchal_stats',
  ACHIEVEMENTS: '@baghchal_achievements',
  DESIGNS: '@baghchal_designs',
  SELECTED_DESIGNS: '@baghchal_selected_designs',
  BOARD_DESIGNS: '@baghchal_board_designs',
  SELECTED_BOARD: '@baghchal_selected_board',
  RESULTS: '@baghchal_results',
  CHALLENGES: '@baghchal_challenges',
};


class StorageService {
  async saveItem<T>(key: string, value: T): Promise<void> {
    try {
      const jsonValue = JSON.stringify(value);
      await AsyncStorage.setItem(key, jsonValue);
    } catch (e) {
      console.error(`Error saving data to ${key}:`, e);
    }
  }

  async getItem<T>(key: string): Promise<T | null> {
    try {
      const jsonValue = await AsyncStorage.getItem(key);
      return jsonValue != null ? JSON.parse(jsonValue) : null;
    } catch (e) {
      console.error(`Error reading data from ${key}:`, e);
      return null;
    }
  }

  async removeItem(key: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(key);
    } catch (e) {
      console.error(`Error removing data from ${key}:`, e);
    }
  }
  
  async clearAll(): Promise<void> {
    try {
      await AsyncStorage.clear();
    } catch (e) {
      console.error('Error clearing async storage:', e);
    }
  }
}

export default new StorageService();
