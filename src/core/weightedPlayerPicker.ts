import { Player, WeightedPickerWeights } from '../types/player';

export const DEFAULT_PICKER_WEIGHTS: WeightedPickerWeights = {
  exponent: 0.8,
  consecutiveMultiplier: 0.35,
};

/**
 * Computes weight for a player based on their session selection count
 * and whether they were chosen in the immediately preceding turn.
 */
export function calculatePlayerWeight(
  selectionCount: number,
  selectedLastTurn: boolean,
  weights: WeightedPickerWeights = DEFAULT_PICKER_WEIGHTS
): number {
  const safeCount = Math.max(0, selectionCount);
  let weight = 1 / Math.pow(1 + safeCount, weights.exponent);

  if (selectedLastTurn) {
    weight *= weights.consecutiveMultiplier;
  }

  return Math.max(weight, 0.0001); // Always strictly > 0
}

export interface PlayerWeightItem {
  player: Player;
  weight: number;
  probability: number;
  selectionCount: number;
  selectedLastTurn: boolean;
}

/**
 * Evaluates active players, calculates weights and probabilities for inspection/debug.
 */
export function getPlayersWithWeights(
  activePlayers: Player[],
  selectionCounts: Record<string, number>,
  lastSelectedId: string | null,
  weights: WeightedPickerWeights = DEFAULT_PICKER_WEIGHTS
): PlayerWeightItem[] {
  if (activePlayers.length === 0) return [];

  const items = activePlayers.map((player) => {
    const count = selectionCounts[player.id] || 0;
    const wasLast = player.id === lastSelectedId;
    const weight = calculatePlayerWeight(count, wasLast, weights);
    return {
      player,
      weight,
      probability: 0,
      selectionCount: count,
      selectedLastTurn: wasLast,
    };
  });

  const totalWeight = items.reduce((acc, item) => acc + item.weight, 0);

  return items.map((item) => ({
    ...item,
    probability: totalWeight > 0 ? item.weight / totalWeight : 1 / items.length,
  }));
}

/**
 * Picks a random player using weighted selection (roulette wheel).
 * All active players have probability > 0.
 *
 * @param activePlayers Array of active players.
 * @param selectionCounts History of picks for the current game mode.
 * @param lastSelectedId ID of the player picked in the previous turn.
 * @param weights Tunable parameters.
 * @param randomFn Optional custom random generator for deterministic testing.
 */
export function pickWeightedPlayer(
  activePlayers: Player[],
  selectionCounts: Record<string, number>,
  lastSelectedId: string | null,
  weights: WeightedPickerWeights = DEFAULT_PICKER_WEIGHTS,
  randomFn: () => number = Math.random
): Player | null {
  if (activePlayers.length === 0) {
    return null;
  }

  if (activePlayers.length === 1) {
    return activePlayers[0];
  }

  const items = getPlayersWithWeights(activePlayers, selectionCounts, lastSelectedId, weights);
  const totalWeight = items.reduce((sum, item) => sum + item.weight, 0);

  const randomPoint = randomFn() * totalWeight;

  let runningSum = 0;
  for (const item of items) {
    runningSum += item.weight;
    if (randomPoint <= runningSum) {
      return item.player;
    }
  }

  // Fallback in case of floating point precision boundary
  return items[items.length - 1].player;
}

