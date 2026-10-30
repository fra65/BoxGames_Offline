import { GameCategory, GameQuestion } from './game';
import { Player } from './player';

export type SecretGamePhase =
  | 'pass-phone'         // Protagonist is picked, screen prompts to pass the phone + "SONO IO"
  | 'secret-question'    // Protagonist alone sees question and inputs numeric/text answer
  | 'hiding-discussion'  // Answer confirmed, secret locked away! Friends guess verbally + "RIVELA RISPOSTA"
  | 'revelation'         // Screen reveals question, protagonist name, and actual answer
  | 'deck-exhausted';    // All questions in selected categories have been played

export interface SecretGameSessionState {
  gameId: string;
  phase: SecretGamePhase;
  currentProtagonist: Player | null;
  currentQuestion: GameQuestion | null;
  secretAnswer: string | number | null; // Kept strictly in memory, never persisted
  selectedCategories: GameCategory[];
  turnCount: number;
}

export type DeckHistory = Record<string, string[]>; // { [gameId]: [questionId1, questionId2, ...] }

