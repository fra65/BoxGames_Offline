import { ALL_CATEGORIES, GameCategory, GameQuestion, VALID_CATEGORIES } from '../types/game';

export interface DatasetValidationReport {
  file: string;
  totalQuestions: number;
  expectedPrefix: string;
  categoryCounts: Record<GameCategory, number>;
  duplicateIds: string[];
  duplicateTexts: string[];
  invalidCategories: { id: string; category: string }[];
  malformedItems: { index: number; reason: string }[];
  missingCategories: GameCategory[];
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

export function validateQuestionDataset(
  data: unknown,
  expectedPrefix: string,
  fileName: string = 'dataset.json'
): DatasetValidationReport {
  const categoryCounts: Record<GameCategory, number> = {
    assurde: 0,
    'tra-amici': 0,
    figuracce: 0,
    'serate-disastri': 0,
    'gli-sbandati': 0,
  };

  const report: DatasetValidationReport = {
    file: fileName,
    totalQuestions: 0,
    expectedPrefix,
    categoryCounts,
    duplicateIds: [],
    duplicateTexts: [],
    invalidCategories: [],
    malformedItems: [],
    missingCategories: [],
    isValid: true,
    errors: [],
    warnings: [],
  };

  if (!Array.isArray(data)) {
    report.isValid = false;
    report.errors.push(`Il file ${fileName} non contiene un array JSON valido al livello principale.`);
    return report;
  }

  report.totalQuestions = data.length;

  if (data.length === 0) {
    report.isValid = false;
    report.errors.push(`Il file ${fileName} è vuoto.`);
    return report;
  }

  const seenIds = new Set<string>();
  const seenTexts = new Map<string, string>(); // normalized text -> id

  data.forEach((item, index) => {
    if (!item || typeof item !== 'object') {
      report.malformedItems.push({ index, reason: 'Elemento non è un oggetto' });
      return;
    }

    const q = item as Partial<GameQuestion>;

    // Check id
    if (!q.id || typeof q.id !== 'string' || q.id.trim() === '') {
      report.malformedItems.push({ index, reason: `Elemento #${index}: ID mancante o non stringa` });
      return;
    }

    const trimmedId = q.id.trim();
    if (!trimmedId.startsWith(expectedPrefix)) {
      report.warnings.push(
        `Elemento #${index} (ID: ${trimmedId}) non inizia con il prefisso atteso "${expectedPrefix}".`
      );
    }

    if (seenIds.has(trimmedId)) {
      report.duplicateIds.push(trimmedId);
    } else {
      seenIds.add(trimmedId);
    }

    // Check category
    if (!q.category || typeof q.category !== 'string' || !VALID_CATEGORIES.has(q.category)) {
      report.invalidCategories.push({ id: trimmedId, category: String(q.category) });
    } else {
      const cat = q.category as GameCategory;
      report.categoryCounts[cat] = (report.categoryCounts[cat] || 0) + 1;
    }

    // Check text
    if (!q.text || typeof q.text !== 'string' || q.text.trim().length === 0) {
      report.malformedItems.push({ index, reason: `Elemento ${trimmedId}: Testo mancante o vuoto` });
      return;
    }

    const normalizedText = q.text.trim().toLowerCase().replace(/\s+/g, ' ');
    if (seenTexts.has(normalizedText)) {
      report.duplicateTexts.push(
        `ID: ${trimmedId} ha testo duplicato con ID: ${seenTexts.get(normalizedText)} ("${q.text.slice(0, 40)}...")`
      );
    } else {
      seenTexts.set(normalizedText, trimmedId);
    }
  });

  // Check missing categories
  ALL_CATEGORIES.forEach((cat) => {
    if ((report.categoryCounts[cat.id] || 0) === 0) {
      report.missingCategories.push(cat.id);
      report.warnings.push(`Nessuna domanda presente per la categoria "${cat.label}" (${cat.id}).`);
    }
  });

  if (report.duplicateIds.length > 0) {
    report.isValid = false;
    report.errors.push(`Trovati ${report.duplicateIds.length} ID duplicati: ${report.duplicateIds.join(', ')}`);
  }

  if (report.invalidCategories.length > 0) {
    report.isValid = false;
    report.errors.push(
      `Trovate ${report.invalidCategories.length} categorie non valide: ` +
        report.invalidCategories.map((c) => `${c.id} -> "${c.category}"`).join(', ')
    );
  }

  if (report.malformedItems.length > 0) {
    report.isValid = false;
    report.errors.push(
      `Trovati ${report.malformedItems.length} elementi malformati: ` +
        report.malformedItems.map((m) => m.reason).join('; ')
    );
  }

  return report;
}

