import {
  filterQuestionsByCategories,
  getDeckStatus,
  drawNextQuestion,
  resetPlayedQuestionsForGame,
} from '../src/core/questionDeckEngine';
import { GameCategory, GameQuestion } from '../src/types/game';

describe('QuestionDeckEngine', () => {
  const dummyQuestions: GameQuestion[] = [
    { id: 'q1', category: 'assurde', text: 'Domanda assurda 1' },
    { id: 'q2', category: 'assurde', text: 'Domanda assurda 2' },
    { id: 'q3', category: 'tra-amici', text: 'Domanda amici 1' },
    { id: 'q4', category: 'figuracce', text: 'Domanda figuracce 1' },
    { id: 'q5', category: 'gli-sbandati', text: 'Domanda sbandati 1' },
  ];

  test('filterQuestionsByCategories: empty categories includes all', () => {
    const all = filterQuestionsByCategories(dummyQuestions, []);
    expect(all).toHaveLength(5);
  });

  test('filterQuestionsByCategories: filters specifically', () => {
    const filtered = filterQuestionsByCategories(dummyQuestions, ['assurde']);
    expect(filtered).toHaveLength(2);
    expect(filtered.map((q) => q.id)).toEqual(['q1', 'q2']);

    const multi = filterQuestionsByCategories(dummyQuestions, ['assurde', 'figuracce']);
    expect(multi).toHaveLength(3);
  });

  test('getDeckStatus: calculates remaining and played correctly', () => {
    const status1 = getDeckStatus(dummyQuestions, [], ['q1', 'q3']);
    expect(status1.totalInFilter).toBe(5);
    expect(status1.playedCount).toBe(2);
    expect(status1.remainingCount).toBe(3);
    expect(status1.isExhausted).toBe(false);

    // Filtered status
    const statusFiltered = getDeckStatus(dummyQuestions, ['assurde'], ['q1']);
    expect(statusFiltered.totalInFilter).toBe(2);
    expect(statusFiltered.playedCount).toBe(1);
    expect(statusFiltered.remainingCount).toBe(1);
    expect(statusFiltered.isExhausted).toBe(false);

    // Exhausted status
    const statusExhausted = getDeckStatus(dummyQuestions, ['assurde'], ['q1', 'q2']);
    expect(statusExhausted.remainingCount).toBe(0);
    expect(statusExhausted.isExhausted).toBe(true);
  });

  test('drawNextQuestion: anti-repetition with seamless auto-reshuffle', () => {
    const categories: GameCategory[] = ['assurde'];
    let playedIds: string[] = [];

    // Turn 1
    const turn1 = drawNextQuestion(dummyQuestions, categories, playedIds);
    expect(turn1.question).not.toBeNull();
    expect(turn1.wasReshuffled).toBe(false);
    playedIds = turn1.updatedPlayedIds;
    expect(playedIds).toHaveLength(1);

    // Turn 2
    const turn2 = drawNextQuestion(dummyQuestions, categories, playedIds);
    expect(turn2.question).not.toBeNull();
    expect(turn2.question?.id).not.toBe(turn1.question?.id);
    expect(turn2.wasReshuffled).toBe(false);
    playedIds = turn2.updatedPlayedIds;
    expect(playedIds).toHaveLength(2);

    // Turn 3: Deck reaches end and automatically reshuffles seamlessly!
    const turn3 = drawNextQuestion(dummyQuestions, categories, playedIds);
    expect(turn3.question).not.toBeNull();
    expect(turn3.wasReshuffled).toBe(true);
    expect(turn3.isExhausted).toBe(false);
    expect(turn3.updatedPlayedIds).toHaveLength(1);
  });

  test('resetPlayedQuestionsForGame: resets correctly', () => {
    const categories: GameCategory[] = ['assurde'];
    const currentPlayed = ['q1', 'q2', 'q3'];

    // Resetting only 'assurde' should remove q1 and q2, keeping q3
    const updated = resetPlayedQuestionsForGame(dummyQuestions, categories, currentPlayed);
    expect(updated).toEqual(['q3']);

    // Resetting with empty categories resets entire game
    const resetAll = resetPlayedQuestionsForGame(dummyQuestions, [], currentPlayed);
    expect(resetAll).toEqual([]);
  });
});
