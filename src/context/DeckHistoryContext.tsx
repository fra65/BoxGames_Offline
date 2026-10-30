import React, { createContext, useContext, useEffect, useState, useMemo, useCallback, useRef } from 'react';
import { GameCategory, GameQuestion } from '../types/game';
import { DeckHistory } from '../types/session';
import {
  DeckStatus,
  drawNextQuestion,
  getDeckStatus as calculateDeckStatus,
  resetPlayedQuestionsForGame,
} from '../core/questionDeckEngine';
import { getQuestionsForGame } from '../registry/gamesRegistry';
import { safeGetItem, safeSetItem, STORAGE_KEYS } from '../core/storage';

interface DeckHistoryContextValue {
  isLoading: boolean;
  getDeckStatus: (gameId: string, selectedCategories: GameCategory[]) => DeckStatus;
  drawNextQuestionForGame: (
    gameId: string,
    selectedCategories: GameCategory[]
  ) => { question: GameQuestion | null; isExhausted: boolean; remainingCount: number; wasReshuffled: boolean };
  resetGameDeck: (gameId: string, selectedCategories?: GameCategory[]) => Promise<void>;
  resetAllDecks: () => Promise<void>;
  getGameCategoryPreferences: (gameId: string) => GameCategory[];
  setGameCategoryPreferences: (gameId: string, categories: GameCategory[]) => Promise<void>;
}

const DeckHistoryContext = createContext<DeckHistoryContextValue | null>(null);

export const DeckHistoryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [deckHistory, setDeckHistory] = useState<DeckHistory>({});
  const [categoryPrefs, setCategoryPrefs] = useState<Record<string, GameCategory[]>>({});
  const [isLoading, setIsLoading] = useState(true);

  const deckHistoryRef = useRef<DeckHistory>({});
  deckHistoryRef.current = deckHistory;

  const categoryPrefsRef = useRef<Record<string, GameCategory[]>>({});
  categoryPrefsRef.current = categoryPrefs;

  useEffect(() => {
    let isMounted = true;
    async function loadData() {
      try {
        const storedHistory = await safeGetItem<DeckHistory>(STORAGE_KEYS.DECK_HISTORY, {});
        const storedPrefs = await safeGetItem<Record<string, GameCategory[]>>(
          STORAGE_KEYS.CATEGORY_PREFERENCES,
          {}
        );

        // Sanitize: if all questions of any game were marked played, reset that game's history
        const cleanedHistory: DeckHistory = { ...storedHistory };
        ['quanto-sei-fuori', 'siamo-davvero-amici', 'chi-e-il-piu-probabile'].forEach((gId) => {
          const total = getQuestionsForGame(gId).length;
          const played = cleanedHistory[gId] || [];
          if (total > 0 && played.length >= total) {
            cleanedHistory[gId] = [];
          }
        });

        if (isMounted) {
          deckHistoryRef.current = cleanedHistory;
          categoryPrefsRef.current = storedPrefs || {};
          setDeckHistory(cleanedHistory);
          setCategoryPrefs(storedPrefs || {});
          setIsLoading(false);
          safeSetItem(STORAGE_KEYS.DECK_HISTORY, cleanedHistory);
        }
      } catch (err) {
        if (isMounted) {
          setDeckHistory({});
          setCategoryPrefs({});
          setIsLoading(false);
        }
      }
    }
    loadData();
    return () => {
      isMounted = false;
    };
  }, []);

  const getDeckStatus = useCallback(
    (gameId: string, selectedCategories: GameCategory[]): DeckStatus => {
      const allQuestions = getQuestionsForGame(gameId);
      const playedIds = deckHistoryRef.current[gameId] || [];
      return calculateDeckStatus(allQuestions, selectedCategories, playedIds);
    },
    []
  );

  const drawNextQuestionForGame = useCallback(
    (
      gameId: string,
      selectedCategories: GameCategory[]
    ): { question: GameQuestion | null; isExhausted: boolean; remainingCount: number; wasReshuffled: boolean } => {
      const allQuestions = getQuestionsForGame(gameId);
      const playedIds = deckHistoryRef.current[gameId] || [];

      const result = drawNextQuestion(allQuestions, selectedCategories, playedIds);

      // Save updated history
      const newHistory: DeckHistory = {
        ...deckHistoryRef.current,
        [gameId]: result.updatedPlayedIds,
      };
      deckHistoryRef.current = newHistory;
      setDeckHistory(newHistory);
      safeSetItem(STORAGE_KEYS.DECK_HISTORY, newHistory);

      return {
        question: result.question,
        isExhausted: result.isExhausted,
        remainingCount: result.remainingCount,
        wasReshuffled: result.wasReshuffled,
      };
    },
    []
  );

  const resetGameDeck = useCallback(async (gameId: string, selectedCategories?: GameCategory[]) => {
    const allQuestions = getQuestionsForGame(gameId);
    const currentPlayed = deckHistoryRef.current[gameId] || [];

    const updatedIds = selectedCategories && selectedCategories.length > 0
      ? resetPlayedQuestionsForGame(allQuestions, selectedCategories, currentPlayed)
      : [];

    const newHistory: DeckHistory = {
      ...deckHistoryRef.current,
      [gameId]: updatedIds,
    };

    deckHistoryRef.current = newHistory;
    setDeckHistory(newHistory);
    await safeSetItem(STORAGE_KEYS.DECK_HISTORY, newHistory);
  }, []);

  const resetAllDecks = useCallback(async () => {
    deckHistoryRef.current = {};
    setDeckHistory({});
    await safeSetItem(STORAGE_KEYS.DECK_HISTORY, {});
  }, []);

  const getGameCategoryPreferences = useCallback((gameId: string): GameCategory[] => {
    return categoryPrefsRef.current[gameId] || []; // Empty means 'All'
  }, []);

  const setGameCategoryPreferences = useCallback(
    async (gameId: string, categories: GameCategory[]) => {
      const updated: Record<string, GameCategory[]> = {
        ...categoryPrefsRef.current,
        [gameId]: categories,
      };
      categoryPrefsRef.current = updated;
      setCategoryPrefs(updated);
      await safeSetItem(STORAGE_KEYS.CATEGORY_PREFERENCES, updated);
    },
    []
  );

  const value = useMemo(
    () => ({
      isLoading,
      getDeckStatus,
      drawNextQuestionForGame,
      resetGameDeck,
      resetAllDecks,
      getGameCategoryPreferences,
      setGameCategoryPreferences,
    }),
    [
      isLoading,
      getDeckStatus,
      drawNextQuestionForGame,
      resetGameDeck,
      resetAllDecks,
      getGameCategoryPreferences,
      setGameCategoryPreferences,
    ]
  );

  return <DeckHistoryContext.Provider value={value}>{children}</DeckHistoryContext.Provider>;
};

export function useDeckHistory(): DeckHistoryContextValue {
  const ctx = useContext(DeckHistoryContext);
  if (!ctx) {
    throw new Error('useDeckHistory deve essere usato all\'interno di DeckHistoryProvider');
  }
  return ctx;
}
