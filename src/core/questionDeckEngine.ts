import { GameCategory, GameQuestion } from '../types/game';

/**
 * Modern Fisher-Yates shuffle algorithm.
 */
export function shuffleArray<T>(array: readonly T[], randomFn: () => number = Math.random): T[] {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(randomFn() * (i + 1));
    const temp = result[i];
    result[i] = result[j];
    result[j] = temp;
  }
  return result;
}

export interface DeckStatus {
  totalInFilter: number;
  remainingCount: number;
  playedCount: number;
  isExhausted: boolean;
}

/**
 * Filters a questions list based on active categories.
 * If selectedCategories is empty, includes all questions.
 */
export function filterQuestionsByCategories(
  allQuestions: readonly GameQuestion[],
  selectedCategories: readonly GameCategory[]
): GameQuestion[] {
  if (selectedCategories.length === 0) {
    return [...allQuestions];
  }
  const categorySet = new Set(selectedCategories);
  return allQuestions.filter((q) => categorySet.has(q.category));
}

/**
 * Returns deck status given a question pool, selected categories, and history of played IDs.
 */
export function getDeckStatus(
  allQuestions: readonly GameQuestion[],
  selectedCategories: readonly GameCategory[],
  playedQuestionIds: readonly string[]
): DeckStatus {
  const filtered = filterQuestionsByCategories(allQuestions, selectedCategories);
  const playedSet = new Set(playedQuestionIds);
  const remaining = filtered.filter((q) => !playedSet.has(q.id));

  return {
    totalInFilter: filtered.length,
    remainingCount: remaining.length,
    playedCount: filtered.length - remaining.length,
    isExhausted: filtered.length > 0 && remaining.length === 0,
  };
}

/**
 * Draws the next question from the available pool without repetition.
 * When all questions in the filter have been seen, it automatically and seamlessly
 * reshuffles the entire pool so the game is never blocked.
 */
export function drawNextQuestion(
  allQuestions: readonly GameQuestion[],
  selectedCategories: readonly GameCategory[],
  playedQuestionIds: readonly string[],
  randomFn: () => number = Math.random
): {
  question: GameQuestion | null;
  updatedPlayedIds: string[];
  isExhausted: boolean;
  remainingCount: number;
  wasReshuffled: boolean;
} {
  const filtered = filterQuestionsByCategories(allQuestions, selectedCategories);
  if (filtered.length === 0) {
    return {
      question: null,
      updatedPlayedIds: [...playedQuestionIds],
      isExhausted: true,
      remainingCount: 0,
      wasReshuffled: false,
    };
  }

  const playedSet = new Set(playedQuestionIds);
  const unplayed = filtered.filter((q) => !playedSet.has(q.id));

  // If all questions have been played, automatically reshuffle the deck!
  if (unplayed.length === 0) {
    const reshuffled = shuffleArray(filtered, randomFn);
    const chosen = reshuffled[0];
    return {
      question: chosen,
      updatedPlayedIds: [chosen.id],
      isExhausted: false,
      remainingCount: filtered.length - 1,
      wasReshuffled: true,
    };
  }

  // Shuffle unplayed questions and draw one
  const shuffled = shuffleArray(unplayed, randomFn);
  const chosen = shuffled[0];
  const updatedPlayedIds = [...playedQuestionIds, chosen.id];

  return {
    question: chosen,
    updatedPlayedIds,
    isExhausted: false,
    remainingCount: unplayed.length - 1,
    wasReshuffled: false,
  };
}

/**
 * Resets played question history for the specific selected categories or entire game.
 */
export function resetPlayedQuestionsForGame(
  allQuestions: readonly GameQuestion[],
  selectedCategories: readonly GameCategory[],
  currentPlayedIds: readonly string[]
): string[] {
  if (selectedCategories.length === 0) {
    return [];
  }
  const filteredIdsToRemove = new Set(
    filterQuestionsByCategories(allQuestions, selectedCategories).map((q) => q.id)
  );
  return currentPlayedIds.filter((id) => !filteredIdsToRemove.has(id));
}
