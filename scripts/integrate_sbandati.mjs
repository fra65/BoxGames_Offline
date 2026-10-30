import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const wordsJsonPath = path.join(rootDir, 'src', 'games', 'impostore', 'data', 'words.all.json');

// Read the raw user data extracted in analyze_user_sbandati.mjs
const analyzeFile = fs.readFileSync(path.join(__dirname, 'analyze_user_sbandati.mjs'), 'utf-8');
const match = analyzeFile.match(/const rawUserData = (\[[\s\S]*?\]);\s*console\.log/);
if (!match) {
  console.error('Could not find rawUserData in analyze_user_sbandati.mjs');
  process.exit(1);
}

const userItems = JSON.parse(match[1]);
console.log(`Loaded ${userItems.length} user items.`);

const currentWords = JSON.parse(fs.readFileSync(wordsJsonPath, 'utf-8'));
const nonSbandati = currentWords.filter((w) => w.categoryId !== 'sbandati');
console.log(`Found ${nonSbandati.length} non-sbandati words to preserve.`);

const newSbandatiWords = userItems.map((item) => ({
  id: item.id,
  categoryId: 'sbandati',
  word: item.word.trim(),
  hint: item.impostorWord.trim(),
}));

const finalWords = [...nonSbandati, ...newSbandatiWords];
console.log(`Total words in final dataset: ${finalWords.length}`);

fs.writeFileSync(wordsJsonPath, JSON.stringify(finalWords, null, 2) + '\n', 'utf-8');
console.log('Successfully written updated words.all.json with user sbandati data!');

