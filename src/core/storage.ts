import AsyncStorage from '@react-native-async-storage/async-storage';

export const STORAGE_KEYS = {
  PLAYERS: '@boxgames_players_v1',
  SELECTION_HISTORY: '@boxgames_player_selection_history_v1',
  LAST_SELECTED: '@boxgames_last_selected_v1',
  DECK_HISTORY: '@boxgames_deck_history_v1',
  CATEGORY_PREFERENCES: '@boxgames_category_prefs_v1',
  SETTINGS: '@boxgames_settings_v1',
} as const;

export async function safeGetItem<T>(key: string, defaultValue: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (!raw) return defaultValue;
    const parsed = JSON.parse(raw) as T;
    return parsed !== null && parsed !== undefined ? parsed : defaultValue;
  } catch (err) {
    console.warn(`[SafeStorage] Errore lettura per chiave ${key}, uso default.`, err);
    return defaultValue;
  }
}

export async function safeSetItem<T>(key: string, value: T): Promise<boolean> {
  try {
    const serialized = JSON.stringify(value);
    await AsyncStorage.setItem(key, serialized);
    return true;
  } catch (err) {
    console.warn(`[SafeStorage] Errore scrittura per chiave ${key}.`, err);
    return false;
  }
}

export async function safeRemoveItem(key: string): Promise<boolean> {
  try {
    await AsyncStorage.removeItem(key);
    return true;
  } catch (err) {
    console.warn(`[SafeStorage] Errore rimozione chiave ${key}.`, err);
    return false;
  }
}

export async function clearAllBoxGamesData(): Promise<boolean> {
  try {
    const keys = Object.values(STORAGE_KEYS);
    await AsyncStorage.multiRemove(keys);
    return true;
  } catch (err) {
    console.warn('[SafeStorage] Errore pulizia multiRemove storage.', err);
    return false;
  }
}

