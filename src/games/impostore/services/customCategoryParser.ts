import { QuestionPair, WordItem } from '../types';

export interface ParseWordsResult {
  validWords: WordItem[];
  invalidLines: { line: number; text: string; reason: string }[];
}

export interface ParseQuestionsResult {
  validQuestions: QuestionPair[];
  invalidLines: { line: number; text: string; reason: string }[];
}

export const CustomCategoryParser = {
  parseBulkWords(categoryId: string, rawText: string): ParseWordsResult {
    const lines = rawText.split(/\r?\n/);
    const validWords: WordItem[] = [];
    const invalidLines: { line: number; text: string; reason: string }[] = [];

    lines.forEach((lineText, index) => {
      const trimmed = lineText.trim();
      if (!trimmed) return; // ignora righe vuote

      const parts = trimmed.split('|').map((p) => p.trim());
      if (parts.length < 2) {
        invalidLines.push({
          line: index + 1,
          text: trimmed,
          reason: 'Formato non valido: richiesto "Parola | Indizio"',
        });
        return;
      }

      const word = parts[0];
      const hint = parts[1];

      if (!word) {
        invalidLines.push({ line: index + 1, text: trimmed, reason: 'Parola mancante' });
        return;
      }
      if (!hint) {
        invalidLines.push({ line: index + 1, text: trimmed, reason: 'Indizio mancante' });
        return;
      }

      validWords.push({
        id: `custom_w_${categoryId}_${Date.now()}_${index}`,
        categoryId,
        word,
        hint,
      });
    });

    return { validWords, invalidLines };
  },

  parseBulkQuestions(categoryId: string, rawText: string): ParseQuestionsResult {
    const lines = rawText.split(/\r?\n/);
    const validQuestions: QuestionPair[] = [];
    const invalidLines: { line: number; text: string; reason: string }[] = [];

    lines.forEach((lineText, index) => {
      const trimmed = lineText.trim();
      if (!trimmed) return;

      const parts = trimmed.split('|').map((p) => p.trim());
      if (parts.length < 3) {
        invalidLines.push({
          line: index + 1,
          text: trimmed,
          reason: 'Formato non valido: richiesto "Domanda originale | Domanda impostore | Unità"',
        });
        return;
      }

      const normalQuestion = parts[0];
      const impostorQuestion = parts[1];
      const unit = parts[2];

      if (!normalQuestion) {
        invalidLines.push({ line: index + 1, text: trimmed, reason: 'Domanda originale mancante' });
        return;
      }
      if (!impostorQuestion) {
        invalidLines.push({ line: index + 1, text: trimmed, reason: 'Domanda impostore mancante' });
        return;
      }
      if (!unit) {
        invalidLines.push({ line: index + 1, text: trimmed, reason: 'Unità numerica mancante' });
        return;
      }

      validQuestions.push({
        id: `custom_q_${categoryId}_${Date.now()}_${index}`,
        categoryId,
        normalQuestion,
        impostorQuestion,
        unit,
      });
    });

    return { validQuestions, invalidLines };
  },
};

