import { validateQuestionDataset } from '../src/utils/validation';
import qsfData from '../src/data/games/quanto-sei-fuori.json';
import sdaData from '../src/data/games/siamo-davvero-amici.json';
import cppData from '../src/data/games/chi-e-il-piu-probabile.json';

describe('DatasetSchemaValidation', () => {
  test('quanto-sei-fuori.json conforms to contract', () => {
    const report = validateQuestionDataset(qsfData, 'qsf-', 'quanto-sei-fuori.json');
    expect(report.isValid).toBe(true);
    expect(report.errors).toHaveLength(0);
    expect(report.duplicateIds).toHaveLength(0);
    expect(report.totalQuestions).toBeGreaterThanOrEqual(15);
    expect(report.missingCategories).toHaveLength(0);
  });

  test('siamo-davvero-amici.json conforms to contract', () => {
    const report = validateQuestionDataset(sdaData, 'sda-', 'siamo-davvero-amici.json');
    expect(report.isValid).toBe(true);
    expect(report.errors).toHaveLength(0);
    expect(report.duplicateIds).toHaveLength(0);
    expect(report.totalQuestions).toBeGreaterThanOrEqual(15);
    expect(report.missingCategories).toHaveLength(0);
  });

  test('chi-e-il-piu-probabile.json conforms to contract', () => {
    const report = validateQuestionDataset(cppData, 'cpp-', 'chi-e-il-piu-probabile.json');
    expect(report.isValid).toBe(true);
    expect(report.errors).toHaveLength(0);
    expect(report.duplicateIds).toHaveLength(0);
    expect(report.totalQuestions).toBeGreaterThanOrEqual(15);
    expect(report.missingCategories).toHaveLength(0);
  });

  test('validator detects invalid category and duplicate ID', () => {
    const corruptedData = [
      { id: 'test-1', category: 'categoria-inesistente', text: 'Test 1' },
      { id: 'test-1', category: 'assurde', text: 'Test 2' },
    ];
    const report = validateQuestionDataset(corruptedData, 'test-', 'corrupted.json');
    expect(report.isValid).toBe(false);
    expect(report.duplicateIds).toContain('test-1');
    expect(report.invalidCategories).toHaveLength(1);
  });
});

