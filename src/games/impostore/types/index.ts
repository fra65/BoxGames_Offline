export type GameMode = 'classic' | 'question';

export interface Category {
  id: string;
  name: string;
  emoji: string;
  description: string;
  isCustom?: boolean;
}

export interface WordItem {
  id: string;
  categoryId: string;
  word: string;
  hint: string;
}

export interface QuestionPair {
  id: string;
  categoryId: string;
  impostorCategoryId?: string;
  normalQuestion: string;
  impostorQuestion: string;
  unit: string;
}

export interface CustomCategory extends Category {
  isCustom: true;
  words: WordItem[];
  questions: QuestionPair[];
}

export interface PlayerRole {
  name: string;
  isImpostor: boolean;
  word?: string;
  hint?: string;
  question?: string;
}

export type ClassicGameStatus =
  | 'setup'
  | 'preview'
  | 'distribution'
  | 'discussion'
  | 'reveal'
  | 'finished';

export type QuestionGameStatus =
  | 'setup'
  | 'preview'
  | 'distribution'
  | 'readyToRevealQuestion'
  | 'discussion'
  | 'reveal'
  | 'finished';

export type GameStatus = ClassicGameStatus | QuestionGameStatus;

export interface GameSettings {
  players: string[];
  impostorCount: number;
  classicCategories: string[];
  questionCategories: string[];
  classicHintEnabled: boolean;
}

export interface GameHistory {
  usedWordIds: string[];
  usedQuestionIds: string[];
}

