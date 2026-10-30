import AsyncStorage from '@react-native-async-storage/async-storage';
import { CustomCategory, GameHistory, GameSettings, WordItem } from '../types';
import { DEFAULT_CATEGORIES } from '../data/categories';
import { normalizeWord } from '../engine/gameEngine';

export const CURRENT_DATASET_VERSION = 'v5_user_sbandati';

// Namespace BoxGames per prevenire collisioni e mantenere compatibilità legacy
const STORAGE_KEYS = {
  PLAYERS: '@boxgames_impostore_players',
  SETTINGS: '@boxgames_impostore_settings',
  HISTORY: '@boxgames_impostore_history',
  CUSTOM_CATEGORIES: '@boxgames_impostore_custom_categories',
  DATASET_VERSION: '@boxgames_impostore_dataset_version',
  LEGACY_PLAYERS: '@impostore_players',
  LEGACY_SETTINGS: '@impostore_settings',
  LEGACY_HISTORY: '@impostore_history',
  LEGACY_CUSTOM_CATEGORIES: '@impostore_custom_categories',
  LEGACY_DATASET_VERSION: '@impostore_dataset_version',
};

export const DEFAULT_PLAYERS: string[] = ['Marco', 'Giulia', 'Luca', 'Chiara', 'Matteo'];

export const DEFAULT_SETTINGS: GameSettings = {
  players: DEFAULT_PLAYERS,
  impostorCount: 1,
  classicCategories: DEFAULT_CATEGORIES.map((c) => c.id),
  questionCategories: DEFAULT_CATEGORIES.filter((c) => c.id !== 'sbandati').map((c) => c.id),
  classicHintEnabled: true,
};

export const DEFAULT_HISTORY: GameHistory = {
  usedWordIds: [],
  usedQuestionIds: [],
};

// Mappatura esplicita per migrare i vecchi ID categoria ai nuovi ID definitivi
export const CATEGORY_MIGRATION_MAP: Record<string, string> = {
  everyday: 'everyday',
  food: 'food',
  cinema_tv: 'pop',
  memes_internet: 'internet',
  trash_italiano: 'trash',
  party_life: 'nightlife',
  hot_adult: 'adult',
  dating_love: 'relationships',
  absurd_nonsense: 'absurd',
  school_work: 'travel',
};

export function migrateCategoryList(
  ids: unknown,
  mode: 'classic' | 'question' = 'classic'
): string[] {
  const defaultList =
    mode === 'question'
      ? DEFAULT_CATEGORIES.filter((c) => c.id !== 'sbandati').map((c) => c.id)
      : DEFAULT_CATEGORIES.map((c) => c.id);

  if (!Array.isArray(ids)) {
    return defaultList;
  }
  const mapped = ids.map((id) => {
    if (typeof id === 'string' && CATEGORY_MIGRATION_MAP[id]) {
      return CATEGORY_MIGRATION_MAP[id];
    }
    return id;
  });
  let unique = Array.from(new Set(mapped)).filter(
    (id): id is string => typeof id === 'string' && id.trim().length > 0
  );
  if (mode === 'question') {
    unique = unique.filter((id) => id !== 'sbandati');
  }
  return unique.length > 0 ? unique : defaultList;
}

export function migrateHistory(
  rawHistory: GameHistory,
  validPreinstalledWordIds: Set<string>,
  validPreinstalledQuestionIds: Set<string>,
  allWords?: WordItem[]
): GameHistory {
  const filteredWords = (rawHistory.usedWordIds || []).filter((id) => {
    if (typeof id !== 'string') return false;
    // Preserva sempre contenuti personalizzati
    if (id.startsWith('custom_')) return true;
    // Preserva solo se è un ID valido del nuovo dataset preinstallato
    return validPreinstalledWordIds.has(id);
  });

  // Espande lo storico per includere gli ID duplicati delle stesse parole normalizzate già giocate
  let expandedWords = filteredWords;
  if (allWords && allWords.length > 0) {
    const usedSet = new Set(filteredWords);
    const usedNorms = new Set<string>();
    for (const w of allWords) {
      if (usedSet.has(w.id)) {
        usedNorms.add(normalizeWord(w.word));
      }
    }
    const additionalIds: string[] = [];
    for (const w of allWords) {
      if (!usedSet.has(w.id) && usedNorms.has(normalizeWord(w.word))) {
        additionalIds.push(w.id);
      }
    }
    if (additionalIds.length > 0) {
      expandedWords = [...filteredWords, ...additionalIds];
    }
  }

  const filteredQuestions = (rawHistory.usedQuestionIds || []).filter((id) => {
    if (typeof id !== 'string') return false;
    // Preserva sempre contenuti personalizzati
    if (id.startsWith('custom_')) return true;
    // Preserva solo se è un ID valido del nuovo dataset preinstallato
    return validPreinstalledQuestionIds.has(id);
  });

  return {
    usedWordIds: Array.from(new Set(expandedWords)),
    usedQuestionIds: Array.from(new Set(filteredQuestions)),
  };
}

export const StorageService = {
  async checkAndRunMigration(
    validWordIds: string[],
    validQuestionIds: string[],
    allWords?: WordItem[]
  ): Promise<boolean> {
    try {
      let currentVersion = await AsyncStorage.getItem(STORAGE_KEYS.DATASET_VERSION);
      if (!currentVersion) {
        currentVersion = await AsyncStorage.getItem(STORAGE_KEYS.LEGACY_DATASET_VERSION);
      }
      if (currentVersion === CURRENT_DATASET_VERSION) {
        return false; // Migrazione già completata
      }

      // 1. Migrazione sicura delle impostazioni (mappatura ID categorie)
      let rawSettingsData = await AsyncStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (!rawSettingsData) {
        rawSettingsData = await AsyncStorage.getItem(STORAGE_KEYS.LEGACY_SETTINGS);
      }
      if (rawSettingsData) {
        try {
          const parsed = JSON.parse(rawSettingsData);
          const migratedSettings: GameSettings = {
            ...DEFAULT_SETTINGS,
            ...parsed,
            classicCategories: migrateCategoryList(parsed.classicCategories, 'classic'),
            questionCategories: migrateCategoryList(parsed.questionCategories, 'question'),
          };
          await AsyncStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(migratedSettings));
        } catch (e) {
          console.warn('Errore durante migrazione impostazioni:', e);
        }
      }

      // 2. Migrazione sicura dello storico (rimuove vecchi ID preinstallati obsoleti, sincronizza varianti duplicate, mantiene custom)
      let rawHistoryData = await AsyncStorage.getItem(STORAGE_KEYS.HISTORY);
      if (!rawHistoryData) {
        rawHistoryData = await AsyncStorage.getItem(STORAGE_KEYS.LEGACY_HISTORY);
      }
      if (rawHistoryData) {
        try {
          const parsed = JSON.parse(rawHistoryData);
          const validWordSet = new Set(validWordIds);
          const validQuestionSet = new Set(validQuestionIds);
          const migratedHistory = migrateHistory(parsed, validWordSet, validQuestionSet, allWords);
          await AsyncStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(migratedHistory));
        } catch (e) {
          console.warn('Errore durante migrazione storico:', e);
        }
      }

      // 3. Registra versione dataset per eseguire la migrazione una sola volta
      await AsyncStorage.setItem(STORAGE_KEYS.DATASET_VERSION, CURRENT_DATASET_VERSION);
      return true;
    } catch (e) {
      console.warn('Errore durante checkAndRunMigration:', e);
      return false;
    }
  },

  async loadPlayers(): Promise<string[]> {
    try {
      let data = await AsyncStorage.getItem(STORAGE_KEYS.PLAYERS);
      if (!data) {
        data = await AsyncStorage.getItem(STORAGE_KEYS.LEGACY_PLAYERS);
      }
      if (data) {
        const parsed = JSON.parse(data);
        if (Array.isArray(parsed) && parsed.length >= 3) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Errore lettura giocatori da storage, uso default:', e);
    }
    return DEFAULT_PLAYERS;
  },

  async savePlayers(players: string[]): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.PLAYERS, JSON.stringify(players));
    } catch (e) {
      console.warn('Errore salvataggio giocatori:', e);
    }
  },

  async loadSettings(): Promise<GameSettings> {
    try {
      let data = await AsyncStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (!data) {
        data = await AsyncStorage.getItem(STORAGE_KEYS.LEGACY_SETTINGS);
      }
      if (data) {
        const parsed = JSON.parse(data);
        return {
          ...DEFAULT_SETTINGS,
          ...parsed,
          classicCategories: migrateCategoryList(parsed.classicCategories, 'classic'),
          questionCategories: migrateCategoryList(parsed.questionCategories, 'question'),
        };
      }
    } catch (e) {
      console.warn('Errore lettura impostazioni, uso default:', e);
    }
    return DEFAULT_SETTINGS;
  },

  async saveSettings(settings: GameSettings): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    } catch (e) {
      console.warn('Errore salvataggio impostazioni:', e);
    }
  },

  async loadHistory(): Promise<GameHistory> {
    try {
      let data = await AsyncStorage.getItem(STORAGE_KEYS.HISTORY);
      if (!data) {
        data = await AsyncStorage.getItem(STORAGE_KEYS.LEGACY_HISTORY);
      }
      if (data) {
        const parsed = JSON.parse(data);
        return {
          usedWordIds: Array.isArray(parsed.usedWordIds) ? parsed.usedWordIds : [],
          usedQuestionIds: Array.isArray(parsed.usedQuestionIds) ? parsed.usedQuestionIds : [],
        };
      }
    } catch (e) {
      console.warn('Errore lettura storico, uso default:', e);
    }
    return DEFAULT_HISTORY;
  },

  async saveHistory(history: GameHistory): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history));
    } catch (e) {
      console.warn('Errore salvataggio storico:', e);
    }
  },

  async resetHistory(): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(DEFAULT_HISTORY));
    } catch (e) {
      console.warn('Errore reset storico:', e);
    }
  },

  async loadCustomCategories(): Promise<CustomCategory[]> {
    try {
      let data = await AsyncStorage.getItem(STORAGE_KEYS.CUSTOM_CATEGORIES);
      if (!data) {
        data = await AsyncStorage.getItem(STORAGE_KEYS.LEGACY_CUSTOM_CATEGORIES);
      }
      if (data) {
        const parsed = JSON.parse(data);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Errore lettura categorie personalizzate:', e);
    }
    return [];
  },

  async saveCustomCategories(categories: CustomCategory[]): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.CUSTOM_CATEGORIES, JSON.stringify(categories));
    } catch (e) {
      console.warn('Errore salvataggio categorie personalizzate:', e);
    }
  },
};

