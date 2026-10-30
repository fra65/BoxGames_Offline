import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const dataDir = path.join(rootDir, 'src', 'data', 'games');

const DATASETS = [
  {
    fileName: 'quanto-sei-fuori.json',
    expectedPrefix: 'qsf-',
    name: 'Quanto sei fuori?',
  },
  {
    fileName: 'siamo-davvero-amici.json',
    expectedPrefix: 'sda-',
    name: 'Siamo davvero amici?',
  },
  {
    fileName: 'chi-e-il-piu-probabile.json',
    expectedPrefix: 'cpp-',
    name: 'Chi è il più probabile?',
  },
];

const ALLOWED_CATEGORIES = [
  'assurde',
  'tra-amici',
  'figuracce',
  'serate-disastri',
  'gli-sbandati',
];

const ANSI = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
  magenta: '\x1b[35m',
  gray: '\x1b[90m',
};

console.log(`${ANSI.bold}${ANSI.cyan}====================================================${ANSI.reset}`);
console.log(`${ANSI.bold}${ANSI.cyan}   BOX GAMES — VALIDATORE DATASET JSON UFFICIALE   ${ANSI.reset}`);
console.log(`${ANSI.bold}${ANSI.cyan}====================================================${ANSI.reset}\n`);

let totalGlobalErrors = 0;
let totalGlobalWarnings = 0;
let totalGlobalQuestions = 0;

for (const ds of DATASETS) {
  const filePath = path.join(dataDir, ds.fileName);
  console.log(`${ANSI.bold}${ANSI.magenta}▶ Verifico: ${ds.name} (${ds.fileName})${ANSI.reset}`);

  if (!fs.existsSync(filePath)) {
    console.log(`  ${ANSI.red}✗ ERRORE: File non trovato in ${filePath}${ANSI.reset}\n`);
    totalGlobalErrors++;
    continue;
  }

  let content;
  try {
    const raw = fs.readFileSync(filePath, 'utf-8');
    content = JSON.parse(raw);
  } catch (err) {
    console.log(`  ${ANSI.red}✗ ERRORE PARSING JSON: ${err.message}${ANSI.reset}\n`);
    totalGlobalErrors++;
    continue;
  }

  if (!Array.isArray(content)) {
    console.log(`  ${ANSI.red}✗ ERRORE: La radice deve essere un array JSON [ ... ]${ANSI.reset}\n`);
    totalGlobalErrors++;
    continue;
  }

  const categoryCounts = Object.fromEntries(ALLOWED_CATEGORIES.map((c) => [c, 0]));
  const seenIds = new Set();
  const seenTexts = new Map();
  const duplicateIds = [];
  const duplicateTexts = [];
  const invalidCategories = [];
  const malformedItems = [];
  const prefixWarnings = [];

  content.forEach((item, index) => {
    if (!item || typeof item !== 'object') {
      malformedItems.push(`Elemento #${index} non è un oggetto.`);
      return;
    }

    const { id, category, text } = item;

    if (!id || typeof id !== 'string') {
      malformedItems.push(`Elemento #${index}: ID mancante o non valido.`);
      return;
    }

    if (!id.startsWith(ds.expectedPrefix)) {
      prefixWarnings.push(`ID "${id}" non inizia con "${ds.expectedPrefix}".`);
    }

    if (seenIds.has(id)) {
      duplicateIds.push(id);
    } else {
      seenIds.add(id);
    }

    if (!category || !ALLOWED_CATEGORIES.includes(category)) {
      invalidCategories.push({ id, category: String(category) });
    } else {
      categoryCounts[category]++;
    }

    if (!text || typeof text !== 'string' || text.trim().length === 0) {
      malformedItems.push(`Elemento ${id}: testo mancante o vuoto.`);
      return;
    }

    const normalized = text.trim().toLowerCase().replace(/\s+/g, ' ');
    if (seenTexts.has(normalized)) {
      duplicateTexts.push(`"${id}" duplica il testo di "${seenTexts.get(normalized)}"`);
    } else {
      seenTexts.set(normalized, id);
    }
  });

  const emptyCategories = ALLOWED_CATEGORIES.filter((c) => categoryCounts[c] === 0);

  // Print results for this dataset
  console.log(`  ${ANSI.gray}• Domande totali:${ANSI.reset} ${ANSI.bold}${content.length}${ANSI.reset}`);
  console.log(`  ${ANSI.gray}• Ripartizione categorie:${ANSI.reset}`);
  for (const cat of ALLOWED_CATEGORIES) {
    const count = categoryCounts[cat];
    const catColor = count > 0 ? ANSI.green : ANSI.yellow;
    console.log(`    - ${cat.padEnd(16)} : ${catColor}${count} domande${ANSI.reset}`);
  }

  let hasFileErrors = false;

  if (duplicateIds.length > 0) {
    hasFileErrors = true;
    totalGlobalErrors += duplicateIds.length;
    console.log(`  ${ANSI.red}✗ ID DUPLICATI (${duplicateIds.length}): ${duplicateIds.join(', ')}${ANSI.reset}`);
  }

  if (invalidCategories.length > 0) {
    hasFileErrors = true;
    totalGlobalErrors += invalidCategories.length;
    console.log(
      `  ${ANSI.red}✗ CATEGORIE NON VALIDE (${invalidCategories.length}): ${invalidCategories
        .map((x) => `${x.id}='${x.category}'`)
        .join(', ')}${ANSI.reset}`
    );
  }

  if (malformedItems.length > 0) {
    hasFileErrors = true;
    totalGlobalErrors += malformedItems.length;
    console.log(`  ${ANSI.red}✗ ELEMENTI MALFORMATI (${malformedItems.length}): ${malformedItems.join('; ')}${ANSI.reset}`);
  }

  if (duplicateTexts.length > 0) {
    totalGlobalWarnings += duplicateTexts.length;
    console.log(`  ${ANSI.yellow}⚠ TESTI DUPLICATI (${duplicateTexts.length}): ${duplicateTexts.join('; ')}${ANSI.reset}`);
  }

  if (prefixWarnings.length > 0) {
    totalGlobalWarnings += prefixWarnings.length;
    console.log(`  ${ANSI.yellow}⚠ AVVISO PREFISSI (${prefixWarnings.length}): ${prefixWarnings.slice(0, 3).join('; ')}${ANSI.reset}`);
  }

  if (emptyCategories.length > 0) {
    totalGlobalWarnings += emptyCategories.length;
    console.log(`  ${ANSI.yellow}⚠ Categorie vuote (${emptyCategories.length}): ${emptyCategories.join(', ')}${ANSI.reset}`);
  }

  if (!hasFileErrors) {
    console.log(`  ${ANSI.green}✓ Struttura valida!${ANSI.reset}`);
  }

  totalGlobalQuestions += content.length;
  console.log('');
}

// ====================================================
// VALIDAZIONE DATASET MODULO IMPOSTORE
// ====================================================
const impostoreDataDir = path.join(rootDir, 'src', 'games', 'impostore', 'data');
const impostoreWordsFile = path.join(impostoreDataDir, 'words.all.json');
const impostoreQuestionsFile = path.join(impostoreDataDir, 'questions.all.json');
const impostoreCategoriesFile = path.join(impostoreDataDir, 'categories.all.json');

console.log(`${ANSI.bold}${ANSI.magenta}▶ Verifico: Modulo L'Impostore (words.all.json, questions.all.json, categories.all.json)${ANSI.reset}`);

try {
  const categoriesRaw = fs.readFileSync(impostoreCategoriesFile, 'utf-8');
  const categories = JSON.parse(categoriesRaw);
  const wordsRaw = fs.readFileSync(impostoreWordsFile, 'utf-8');
  const words = JSON.parse(wordsRaw);
  const questionsRaw = fs.readFileSync(impostoreQuestionsFile, 'utf-8');
  const questions = JSON.parse(questionsRaw);

  const validCategoryIds = new Set(categories.map((c) => c.id));

  // Controllo Categorie
  if (!Array.isArray(categories) || categories.length < 11) {
    totalGlobalErrors++;
    console.log(`  ${ANSI.red}✗ Categorie insufficienti: ${categories.length} (min 11)${ANSI.reset}`);
  }

  // Controllo Parole
  const seenWordIds = new Set();
  let invalidWords = 0;
  for (const w of words) {
    if (!w.id || seenWordIds.has(w.id) || !w.word || !w.hint || !validCategoryIds.has(w.categoryId)) {
      invalidWords++;
    } else {
      seenWordIds.add(w.id);
    }
  }

  if (words.length < 1974 || invalidWords > 0) {
    totalGlobalErrors += invalidWords + (words.length < 1974 ? 1 : 0);
    console.log(`  ${ANSI.red}✗ Errori parole: ${invalidWords} non valide o totale ${words.length} < 1974${ANSI.reset}`);
  } else {
    console.log(`  ${ANSI.gray}• Parole Impostore:${ANSI.reset} ${ANSI.bold}${words.length}${ANSI.reset} ${ANSI.green}✓${ANSI.reset}`);
  }

  // Controllo Domande
  const seenQuestionIds = new Set();
  let invalidQuestions = 0;
  for (const q of questions) {
    if (!q.id || seenQuestionIds.has(q.id) || !q.normalQuestion || !q.impostorQuestion || !q.unit || !validCategoryIds.has(q.categoryId)) {
      invalidQuestions++;
    } else {
      seenQuestionIds.add(q.id);
    }
  }

  if (questions.length < 500 || invalidQuestions > 0) {
    totalGlobalErrors += invalidQuestions + (questions.length < 500 ? 1 : 0);
    console.log(`  ${ANSI.red}✗ Errori domande: ${invalidQuestions} non valide o totale ${questions.length} < 500${ANSI.reset}`);
  } else {
    console.log(`  ${ANSI.gray}• Coppie domande Impostore:${ANSI.reset} ${ANSI.bold}${questions.length}${ANSI.reset} ${ANSI.green}✓${ANSI.reset}`);
  }

  console.log(`  ${ANSI.green}✓ Modulo Impostore integrato e dataset validi!${ANSI.reset}\n`);
} catch (err) {
  totalGlobalErrors++;
  console.log(`  ${ANSI.red}✗ Errore lettura dataset Impostore: ${err.message}${ANSI.reset}\n`);
}

console.log(`${ANSI.bold}----------------------------------------------------${ANSI.reset}`);
console.log(`${ANSI.bold}RIEPILOGO GENERALE:${ANSI.reset}`);
console.log(`  Domande totali caricate : ${ANSI.bold}${totalGlobalQuestions}${ANSI.reset}`);
console.log(`  Errori bloccanti        : ${totalGlobalErrors > 0 ? ANSI.red : ANSI.green}${totalGlobalErrors}${ANSI.reset}`);
console.log(`  Avvisi / Categorie vuote: ${totalGlobalWarnings > 0 ? ANSI.yellow : ANSI.green}${totalGlobalWarnings}${ANSI.reset}`);
console.log(`${ANSI.bold}----------------------------------------------------${ANSI.reset}`);

if (totalGlobalErrors > 0) {
  console.log(`\n${ANSI.bold}${ANSI.red}ESITO: VALIDAZIONE FALLITA. Risolvi gli errori sopra indicati prima di procedere.${ANSI.reset}\n`);
  process.exit(1);
} else {
  console.log(`\n${ANSI.bold}${ANSI.green}ESITO: TUTTI I DATASET SONO VALIDI E PRONTI ALL'USO!${ANSI.reset}\n`);
  process.exit(0);
}

