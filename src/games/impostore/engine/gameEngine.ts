import { PlayerRole, QuestionPair, WordItem } from '../types';

export interface SecretData {
  mode: 'classic' | 'question';
  word?: string;
  hint?: string;
  normalQuestion?: string;
  impostorQuestion?: string;
  hintEnabled?: boolean;
}

export function normalizeWord(word: string): string {
  if (!word) return '';
  return word
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ');
}

export const GameEngine = {
  normalizeWord(word: string): string {
    return normalizeWord(word);
  },

  validatePlayers(players: string[]): { isValid: boolean; error?: string; cleanPlayers: string[] } {
    const clean = players.map((p) => p.trim()).filter((p) => p.length > 0);

    if (clean.length < 3) {
      return { isValid: false, error: 'Sono necessari almeno 3 giocatori per iniziare.', cleanPlayers: clean };
    }
    if (clean.length > 15) {
      return { isValid: false, error: 'Il numero massimo consentito è di 15 giocatori.', cleanPlayers: clean };
    }

    const seen = new Set<string>();
    for (const name of clean) {
      const lower = name.toLowerCase();
      if (seen.has(lower)) {
        return { isValid: false, error: `Il nome "${name}" è duplicato. Usa nomi distinti.`, cleanPlayers: clean };
      }
      seen.add(lower);
    }

    return { isValid: true, cleanPlayers: clean };
  },

  getMaxImpostors(playerCount: number): number {
    if (playerCount < 3) return 1;
    // Deve garantire sempre almeno 2 giocatori normali
    const maxPossible = playerCount - 2;
    return Math.min(3, Math.max(1, maxPossible));
  },

  getValidImpostorCount(playerCount: number, requested: number): number {
    const max = this.getMaxImpostors(playerCount);
    if (requested < 1) return 1;
    if (requested > max) return max;
    return requested;
  },

  /**
   * Seleziona gli indici degli impostori usando un'estrazione casuale ponderata non deterministica.
   * Tutti i giocatori mantengono sempre probabilità positiva (> 0).
   * Gli impostori della partita precedente sono leggermente sfavoriti (peso ridotto), ma possono comunque essere riesposti.
   * Non viene usata nessuna turnazione rigida o prevedibile.
   */
  pickImpostorIndices(
    players: string[],
    impostorCount: number,
    lastImpostorNames: string[] = []
  ): Set<number> {
    const validCount = this.getValidImpostorCount(players.length, impostorCount);

    // Costruisce la lista di candidati con indice e peso
    const recentSet = new Set(lastImpostorNames.map((n) => n.trim().toLowerCase()));
    const candidates = players.map((name, index) => {
      const wasRecent = recentSet.has(name.trim().toLowerCase());
      // Chi è stato impostore recentemente ha un peso ridotto (sfavorito), ma > 0 (ripetizione possibile)
      const weight = wasRecent ? 0.45 : 1.0;
      return { index, weight };
    });

    const chosenIndices = new Set<number>();

    // Estrazione ponderata senza reinserimento
    while (chosenIndices.size < validCount && candidates.length > 0) {
      const totalWeight = candidates.reduce((sum, c) => sum + c.weight, 0);
      const randPoint = Math.random() * totalWeight;

      let running = 0;
      let pickedCandidateIndex = candidates.length - 1;

      for (let i = 0; i < candidates.length; i++) {
        running += candidates[i].weight;
        if (randPoint <= running) {
          pickedCandidateIndex = i;
          break;
        }
      }

      const picked = candidates[pickedCandidateIndex];
      chosenIndices.add(picked.index);
      candidates.splice(pickedCandidateIndex, 1);
    }

    return chosenIndices;
  },

  assignRoles(
    players: string[],
    impostorCount: number,
    secretData: SecretData,
    lastImpostorNames: string[] = []
  ): PlayerRole[] {
    const impostorIndices = this.pickImpostorIndices(players, impostorCount, lastImpostorNames);

    return players.map((playerName, index) => {
      const isImpostor = impostorIndices.has(index);

      if (secretData.mode === 'classic') {
        if (isImpostor) {
          return {
            name: playerName,
            isImpostor: true,
            hint: secretData.hintEnabled ? secretData.hint : undefined,
          };
        }
        return {
          name: playerName,
          isImpostor: false,
          word: secretData.word,
        };
      } else {
        // Question mode
        if (isImpostor) {
          return {
            name: playerName,
            isImpostor: true,
            question: secretData.impostorQuestion,
          };
        }
        return {
          name: playerName,
          isImpostor: false,
          question: secretData.normalQuestion,
        };
      }
    });
  },

  selectWord(
    allWords: WordItem[],
    activeCategoryIds: string[],
    usedWordIds: string[]
  ): { word: WordItem | null; isExhausted: boolean; totalInCategory: number } {
    const matchingWords = allWords.filter((w) => activeCategoryIds.includes(w.categoryId));
    if (matchingWords.length === 0) {
      return { word: null, isExhausted: false, totalInCategory: 0 };
    }

    // 1. Raccoglie gli ID usati e le relative parole normalizzate
    const usedSet = new Set(usedWordIds);
    const usedNormalized = new Set<string>();
    for (const w of allWords) {
      if (usedSet.has(w.id)) {
        usedNormalized.add(normalizeWord(w.word));
      }
    }

    // 2. Raggruppa i candidati per parola normalizzata per deduplicare tra categorie
    const candidateGroups = new Map<string, WordItem[]>();
    for (const item of matchingWords) {
      const norm = normalizeWord(item.word);
      const list = candidateGroups.get(norm);
      if (list) {
        list.push(item);
      } else {
        candidateGroups.set(norm, [item]);
      }
    }

    const totalUniqueCandidates = candidateGroups.size;

    // 3. Filtra i gruppi disponibili (esclude parole già presenti nello storico, per ID o per termine normalizzato)
    const availableGroups: WordItem[][] = [];
    for (const [norm, variants] of candidateGroups.entries()) {
      if (usedNormalized.has(norm)) {
        continue;
      }
      const isAnyIdUsed = variants.some((v) => usedSet.has(v.id));
      if (isAnyIdUsed) {
        continue;
      }
      availableGroups.push(variants);
    }

    if (availableGroups.length === 0) {
      return { word: null, isExhausted: true, totalInCategory: totalUniqueCandidates };
    }

    // 4. Estrae un gruppo con probabilità uniforme per parola unica (nessun favoritismo per termini presenti in più categorie)
    const randomIndex = Math.floor(Math.random() * availableGroups.length);
    const chosenGroup = availableGroups[randomIndex];

    // 5. Se ci sono più varianti con indizi diversi, ne sceglie una variante casuale
    const chosenWord = chosenGroup[Math.floor(Math.random() * chosenGroup.length)];

    return {
      word: chosenWord,
      isExhausted: false,
      totalInCategory: totalUniqueCandidates,
    };
  },

  selectQuestionPair(
    allQuestions: QuestionPair[],
    activeCategoryIds: string[],
    usedQuestionIds: string[]
  ): { pair: QuestionPair | null; isExhausted: boolean; totalInCategory: number } {
    // La selezione delle categorie opera sulla categoria principale della coppia (categoryId).
    // La domanda impostore può appartenere a una categoria differente.
    const matching = allQuestions.filter((q) => activeCategoryIds.includes(q.categoryId));

    if (matching.length === 0) {
      return { pair: null, isExhausted: false, totalInCategory: 0 };
    }

    const usedSet = new Set(usedQuestionIds);
    const available = matching.filter((q) => !usedSet.has(q.id));

    if (available.length === 0) {
      return { pair: null, isExhausted: true, totalInCategory: matching.length };
    }

    const randomIndex = Math.floor(Math.random() * available.length);
    return {
      pair: available[randomIndex],
      isExhausted: false,
      totalInCategory: matching.length,
    };
  },

  getRandomStartingPlayer(players: string[]): string {
    if (players.length === 0) return '';
    const idx = Math.floor(Math.random() * players.length);
    return players[idx];
  },
};

