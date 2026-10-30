export interface Player {
  id: string;
  name: string;
  active: boolean;
  createdAt: number;
}

export interface PlayerStats {
  selectionCount: number;
  lastSelectedAt?: number;
}

/**
 * Historical selection records per game mode:
 * {
 *   'quanto-sei-fuori': { 'player-1': 3, 'player-2': 1 },
 *   'siamo-davvero-amici': { 'player-1': 0, 'player-2': 2 }
 * }
 */
export type PlayerSelectionHistory = Record<string, Record<string, number>>;

/**
 * Tracks who was chosen in the immediately preceding turn for each game mode:
 * { 'quanto-sei-fuori': 'player-1' }
 */
export type LastSelectedByGame = Record<string, string | null>;

export interface WeightedPickerWeights {
  exponent: number;            // default 0.8
  consecutiveMultiplier: number; // default 0.35
}

