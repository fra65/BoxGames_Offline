import React, { createContext, useContext, useEffect, useState, useMemo, useCallback, useRef } from 'react';
import { Player, PlayerSelectionHistory, LastSelectedByGame } from '../types/player';
import { pickWeightedPlayer } from '../core/weightedPlayerPicker';
import { safeGetItem, safeSetItem, STORAGE_KEYS } from '../core/storage';

interface PlayersContextValue {
  players: Player[];
  activePlayers: Player[];
  isLoading: boolean;
  addPlayer: (name: string) => boolean;
  updatePlayer: (id: string, name: string) => boolean;
  deletePlayer: (id: string) => void;
  togglePlayerActive: (id: string) => void;
  setAllPlayersActive: (active: boolean) => void;
  pickNextProtagonist: (gameId: string) => Player | null;
  resetSelectionHistory: (gameId?: string) => Promise<void>;
  getPlayerSelectionCount: (gameId: string, playerId: string) => number;
}

const DEFAULT_PLAYERS: Player[] = [
  { id: 'p-1', name: 'Marco', active: true, createdAt: 1 },
  { id: 'p-2', name: 'Giulia', active: true, createdAt: 2 },
  { id: 'p-3', name: 'Andrea', active: true, createdAt: 3 },
  { id: 'p-4', name: 'Chiara', active: true, createdAt: 4 },
];

const PlayersContext = createContext<PlayersContextValue | null>(null);

export const PlayersProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [players, setPlayers] = useState<Player[]>([]);
  const [selectionHistory, setSelectionHistory] = useState<PlayerSelectionHistory>({});
  const [lastSelectedByGame, setLastSelectedByGame] = useState<LastSelectedByGame>({});
  const [isLoading, setIsLoading] = useState(true);

  const activePlayers = useMemo(() => players.filter((p) => p.active), [players]);

  const activePlayersRef = useRef<Player[]>([]);
  activePlayersRef.current = activePlayers;

  const selectionHistoryRef = useRef<PlayerSelectionHistory>({});
  selectionHistoryRef.current = selectionHistory;

  const lastSelectedByGameRef = useRef<LastSelectedByGame>({});
  lastSelectedByGameRef.current = lastSelectedByGame;

  // Load from storage on mount
  useEffect(() => {
    let isMounted = true;
    async function loadData() {
      try {
        const storedPlayers = await safeGetItem<Player[]>(STORAGE_KEYS.PLAYERS, DEFAULT_PLAYERS);
        const storedHistory = await safeGetItem<PlayerSelectionHistory>(
          STORAGE_KEYS.SELECTION_HISTORY,
          {}
        );
        const storedLast = await safeGetItem<LastSelectedByGame>(STORAGE_KEYS.LAST_SELECTED, {});

        if (isMounted) {
          const resolvedPlayers = Array.isArray(storedPlayers) && storedPlayers.length > 0 ? storedPlayers : DEFAULT_PLAYERS;
          activePlayersRef.current = resolvedPlayers.filter((p) => p.active);
          selectionHistoryRef.current = storedHistory || {};
          lastSelectedByGameRef.current = storedLast || {};
          setPlayers(resolvedPlayers);
          setSelectionHistory(storedHistory || {});
          setLastSelectedByGame(storedLast || {});
          setIsLoading(false);
        }
      } catch (err) {
        if (isMounted) {
          setPlayers(DEFAULT_PLAYERS);
          setIsLoading(false);
        }
      }
    }
    loadData();
    return () => {
      isMounted = false;
    };
  }, []);

  const savePlayers = useCallback(async (newPlayers: Player[]) => {
    setPlayers(newPlayers);
    await safeSetItem(STORAGE_KEYS.PLAYERS, newPlayers);
  }, []);

  const addPlayer = useCallback(
    (name: string): boolean => {
      const trimmed = name.trim();
      if (!trimmed) return false;
      if (players.some((p) => p.name.toLowerCase() === trimmed.toLowerCase())) {
        return false;
      }
      const newPlayer: Player = {
        id: `p-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        name: trimmed,
        active: true,
        createdAt: Date.now(),
      };
      const updated = [...players, newPlayer];
      savePlayers(updated);
      return true;
    },
    [players, savePlayers]
  );

  const updatePlayer = useCallback(
    (id: string, name: string): boolean => {
      const trimmed = name.trim();
      if (!trimmed) return false;
      if (players.some((p) => p.id !== id && p.name.toLowerCase() === trimmed.toLowerCase())) {
        return false;
      }
      const updated = players.map((p) => (p.id === id ? { ...p, name: trimmed } : p));
      savePlayers(updated);
      return true;
    },
    [players, savePlayers]
  );

  const deletePlayer = useCallback(
    (id: string) => {
      const updated = players.filter((p) => p.id !== id);
      savePlayers(updated);
    },
    [players, savePlayers]
  );

  const togglePlayerActive = useCallback(
    (id: string) => {
      const updated = players.map((p) => (p.id === id ? { ...p, active: !p.active } : p));
      savePlayers(updated);
    },
    [players, savePlayers]
  );

  const setAllPlayersActive = useCallback(
    (active: boolean) => {
      const updated = players.map((p) => ({ ...p, active }));
      savePlayers(updated);
    },
    [players, savePlayers]
  );

  const getPlayerSelectionCount = useCallback(
    (gameId: string, playerId: string): number => {
      return selectionHistoryRef.current[gameId]?.[playerId] || 0;
    },
    []
  );

  const pickNextProtagonist = useCallback((gameId: string): Player | null => {
    const currentActive = activePlayersRef.current;
    if (currentActive.length === 0) return null;

    const gameHistory = selectionHistoryRef.current[gameId] || {};
    const lastSelectedId = lastSelectedByGameRef.current[gameId] || null;

    const chosen = pickWeightedPlayer(currentActive, gameHistory, lastSelectedId);
    if (!chosen) return null;

    const newHistory: PlayerSelectionHistory = {
      ...selectionHistoryRef.current,
      [gameId]: {
        ...gameHistory,
        [chosen.id]: (gameHistory[chosen.id] || 0) + 1,
      },
    };

    const newLastSelected: LastSelectedByGame = {
      ...lastSelectedByGameRef.current,
      [gameId]: chosen.id,
    };

    selectionHistoryRef.current = newHistory;
    lastSelectedByGameRef.current = newLastSelected;

    setSelectionHistory(newHistory);
    setLastSelectedByGame(newLastSelected);

    safeSetItem(STORAGE_KEYS.SELECTION_HISTORY, newHistory);
    safeSetItem(STORAGE_KEYS.LAST_SELECTED, newLastSelected);

    return chosen;
  }, []);

  const resetSelectionHistory = useCallback(async (gameId?: string) => {
    if (gameId) {
      const updatedHistory = { ...selectionHistoryRef.current };
      delete updatedHistory[gameId];
      const updatedLast = { ...lastSelectedByGameRef.current };
      delete updatedLast[gameId];

      selectionHistoryRef.current = updatedHistory;
      lastSelectedByGameRef.current = updatedLast;
      setSelectionHistory(updatedHistory);
      setLastSelectedByGame(updatedLast);
      await safeSetItem(STORAGE_KEYS.SELECTION_HISTORY, updatedHistory);
      await safeSetItem(STORAGE_KEYS.LAST_SELECTED, updatedLast);
    } else {
      selectionHistoryRef.current = {};
      lastSelectedByGameRef.current = {};
      setSelectionHistory({});
      setLastSelectedByGame({});
      await safeSetItem(STORAGE_KEYS.SELECTION_HISTORY, {});
      await safeSetItem(STORAGE_KEYS.LAST_SELECTED, {});
    }
  }, []);

  const value = useMemo(
    () => ({
      players,
      activePlayers,
      isLoading,
      addPlayer,
      updatePlayer,
      deletePlayer,
      togglePlayerActive,
      setAllPlayersActive,
      pickNextProtagonist,
      resetSelectionHistory,
      getPlayerSelectionCount,
    }),
    [
      players,
      activePlayers,
      isLoading,
      addPlayer,
      updatePlayer,
      deletePlayer,
      togglePlayerActive,
      setAllPlayersActive,
      pickNextProtagonist,
      resetSelectionHistory,
      getPlayerSelectionCount,
    ]
  );

  return <PlayersContext.Provider value={value}>{children}</PlayersContext.Provider>;
};

export function usePlayers(): PlayersContextValue {
  const ctx = useContext(PlayersContext);
  if (!ctx) {
    throw new Error('usePlayers deve essere usato all\'interno di un PlayersProvider');
  }
  return ctx;
}
