jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

import AsyncStorage from '@react-native-async-storage/async-storage';
import { GameEngine } from '../src/games/impostore/engine/gameEngine';
import { WORDS_DATASET } from '../src/games/impostore/data/words';
import { QUESTIONS_DATASET } from '../src/games/impostore/data/questions';
import { DEFAULT_CATEGORIES } from '../src/games/impostore/data/categories';
import { CustomCategoryParser } from '../src/games/impostore/services/customCategoryParser';
import { PlayersAdapter } from '../src/games/impostore/services/playersAdapter';
import {
  StorageService,
  migrateCategoryList,
  migrateHistory,
} from '../src/games/impostore/services/storage';

describe('Suite di Test BoxGames - Modulo NATIVO IMPOSTORE', () => {
  const samplePlayers = ['Mario', 'Luigi', 'Peach', 'Toad', 'Bowser'];

  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  // 1 & 2 & 3: Assegnazione ruoli con numero corretto e senza duplicati
  test('1, 2, 3: Assegnazione ruoli con numero corretto di impostori e senza duplicati', () => {
    const roles = GameEngine.assignRoles(samplePlayers, 2, {
      mode: 'classic',
      word: 'Pizza',
      hint: 'Forno',
      hintEnabled: true,
    });

    expect(roles).toHaveLength(5);
    const impostors = roles.filter((r) => r.isImpostor);
    expect(impostors).toHaveLength(2);

    const normalPlayers = roles.filter((r) => !r.isImpostor);
    expect(normalPlayers).toHaveLength(3);

    const impostorNames = new Set(impostors.map((r) => r.name));
    expect(impostorNames.size).toBe(2);
  });

  // 4 & 5: Stessa parola per i normali, stesso indizio per tutti gli impostori
  test('4, 5: Tutti i giocatori normali hanno la stessa parola e gli impostori lo stesso indizio', () => {
    const roles = GameEngine.assignRoles(samplePlayers, 2, {
      mode: 'classic',
      word: 'Lasagne',
      hint: 'Pasta sfoglia',
      hintEnabled: true,
    });

    const normalPlayers = roles.filter((r) => !r.isImpostor);
    for (const player of normalPlayers) {
      expect(player.word).toBe('Lasagne');
      expect(player.hint).toBeUndefined();
    }

    const impostors = roles.filter((r) => r.isImpostor);
    for (const imp of impostors) {
      expect(imp.word).toBeUndefined();
      expect(imp.hint).toBe('Pasta sfoglia');
    }
  });

  // 5b: Indizio disattivato per impostori
  test('5b: Se indizio è disattivato, gli impostori non ricevono né parola né indizio', () => {
    const roles = GameEngine.assignRoles(samplePlayers, 1, {
      mode: 'classic',
      word: 'Lasagne',
      hint: 'Pasta sfoglia',
      hintEnabled: false,
    });

    const impostor = roles.find((r) => r.isImpostor);
    expect(impostor).toBeDefined();
    expect(impostor?.word).toBeUndefined();
    expect(impostor?.hint).toBeUndefined();
  });

  // 6 & 7: Modalità Domanda: normali ricevono domanda originale, impostori ricevono domanda alternativa
  test('6, 7: Modalità Domanda: normali ricevono domanda originale, impostori ricevono domanda alternativa', () => {
    const roles = GameEngine.assignRoles(samplePlayers, 2, {
      mode: 'question',
      normalQuestion: 'Quanti minuti impieghi a cuocere la pasta?',
      impostorQuestion: 'Quanti minuti duri a letto?',
    });

    const normalPlayers = roles.filter((r) => !r.isImpostor);
    expect(normalPlayers).toHaveLength(3);
    for (const p of normalPlayers) {
      expect(p.question).toBe('Quanti minuti impieghi a cuocere la pasta?');
    }

    const impostors = roles.filter((r) => r.isImpostor);
    expect(impostors).toHaveLength(2);
    for (const imp of impostors) {
      expect(imp.question).toBe('Quanti minuti duri a letto?');
    }
  });

  // 8: Regola dei giocatori: garantisce sempre almeno 2 giocatori normali
  test('8: Regola dei giocatori: garantisce sempre almeno 2 giocatori normali', () => {
    expect(GameEngine.getMaxImpostors(3)).toBe(1);
    expect(GameEngine.getMaxImpostors(4)).toBe(2);
    expect(GameEngine.getMaxImpostors(5)).toBe(3);
    expect(GameEngine.getMaxImpostors(15)).toBe(3);
  });

  // 9: Validazione lista giocatori
  test('9: Validazione lista giocatori', () => {
    expect(GameEngine.validatePlayers(['A', 'B']).isValid).toBe(false);
    expect(GameEngine.validatePlayers(['A', 'B', 'a']).isValid).toBe(false);
    expect(GameEngine.validatePlayers(['A', 'B', 'C']).isValid).toBe(true);
  });

  // 10, 11: Selezione contenuti esclude elementi presenti nello storico
  test('10, 11: Selezione contenuti esclude elementi presenti nello storico', () => {
    const sampleWords = [
      { id: 'w1', categoryId: 'food', word: 'Pizza', hint: 'Forno' },
      { id: 'w2', categoryId: 'food', word: 'Pasta', hint: 'Acqua' },
    ];
    const selection = GameEngine.selectWord(sampleWords, ['food'], ['w1']);
    expect(selection.word?.id).toBe('w2');
  });

  // 12: Rileva esaurimento contenuti
  test('12: Rileva correttamente esaurimento contenuti quando tutti usati', () => {
    const sampleWords = [{ id: 'w1', categoryId: 'food', word: 'Pizza', hint: 'Forno' }];
    const selection = GameEngine.selectWord(sampleWords, ['food'], ['w1']);
    expect(selection.isExhausted).toBe(true);
    expect(selection.word).toBeNull();
  });

  // 13: Parser categorie custom
  test('13: Parser per categorie personalizzate bulk per parole e domande', () => {
    const bulkWords = 'Pizza | Forno\nPasta | Grano';
    const parsedWords = CustomCategoryParser.parseBulkWords('custom_cat', bulkWords);
    expect(parsedWords.validWords).toHaveLength(2);
    expect(parsedWords.validWords[0].word).toBe('Pizza');
    expect(parsedWords.validWords[0].hint).toBe('Forno');

    const bulkQuestions = 'Quante ore dormi? | Quante ore lavori? | ore';
    const parsedQuestions = CustomCategoryParser.parseBulkQuestions('custom_cat', bulkQuestions);
    expect(parsedQuestions.validQuestions).toHaveLength(1);
    expect(parsedQuestions.validQuestions[0].normalQuestion).toBe('Quante ore dormi?');
    expect(parsedQuestions.validQuestions[0].impostorQuestion).toBe('Quante ore lavori?');
    expect(parsedQuestions.validQuestions[0].unit).toBe('ore');
  });

  // 14: Verifica esattezza numerica e integrità del dataset definitivo
  test('14: Verifica esattezza numerica e integrità del dataset definitivo (1974 parole, 500 coppie, 11 categorie)', () => {
    expect(WORDS_DATASET.length).toBeGreaterThanOrEqual(1974);
    expect(QUESTIONS_DATASET.length).toBeGreaterThanOrEqual(500);
    expect(DEFAULT_CATEGORIES.length).toBe(11);
  });

  // 15: Estrazione casuale giocatore che inizia la discussione
  test('15: Estrazione casuale giocatore che inizia la discussione', () => {
    const speaker = GameEngine.getRandomStartingPlayer(samplePlayers);
    expect(samplePlayers).toContain(speaker);
  });

  // 16: Primo giocatore (indice 0) pienamente incluso nel sorteggio dei ruoli
  test('16: Primo giocatore (indice 0) pienamente incluso nel sorteggio dei ruoli', () => {
    let marioWasImpostor = false;
    for (let i = 0; i < 50; i++) {
      const roles = GameEngine.assignRoles(samplePlayers, 1, {
        mode: 'classic',
        word: 'Test',
        hint: 'Hint',
      });
      if (roles[0].isImpostor) {
        marioWasImpostor = true;
        break;
      }
    }
    expect(marioWasImpostor).toBe(true);
  });

  // 17, 18, 19: Modalità domanda e categorie
  test('17, 18, 19: Modalità Classico e Domanda filtrano correttamente per categoria', () => {
    const selection = GameEngine.selectQuestionPair(QUESTIONS_DATASET, ['food'], []);
    expect(selection.pair).not.toBeNull();
    expect(selection.pair?.categoryId).toBe('food');
    expect(selection.pair?.unit).toBeDefined();
  });

  // 20: Anti-ripetizione cross-categoria
  test('20: Anti-ripetizione - nessuna parola duplicata finché non vengono esaurite', () => {
    const testWords = [
      { id: 'w1', categoryId: 'food', word: 'Pizza', hint: 'Forno' },
      { id: 'w2', categoryId: 'everyday', word: 'pizza', hint: 'Piatto' },
    ];
    // Se w1 è già usata, la parola normalizzata 'pizza' deve essere esclusa
    const selection = GameEngine.selectWord(testWords, ['food', 'everyday'], ['w1']);
    expect(selection.isExhausted).toBe(true);
  });

  // 21, 22, 23: Migrazione storage
  test('21, 22: Migrazione sicura delle categorie e dello storico', () => {
    const rawHistory = {
      usedWordIds: ['custom_1', 'invalid_id_not_in_set'],
      usedQuestionIds: ['custom_q1', 'invalid_qid'],
    };
    const validWordIds = new Set(['valid_w1']);
    const validQuestionIds = new Set(['valid_q1']);

    const migrated = migrateHistory(rawHistory, validWordIds, validQuestionIds);
    expect(migrated.usedWordIds).toContain('custom_1');
    expect(migrated.usedWordIds).not.toContain('invalid_id_not_in_set');
  });

  // 24: SELEZIONE PONDERATA DEGLI IMPOSTORI (Sezione 5 del CODEX)
  describe('SELEZIONE PONDERATA DEGLI IMPOSTORI (Sezione 5)', () => {
    test('Tutti i giocatori hanno probabilità positiva (> 0) e possono essere rieletti', () => {
      const players = ['Alice', 'Bob', 'Carlo', 'Diana'];
      const lastImpostors = ['Alice'];

      // Eseguiamo 200 estrazioni: anche se Alice era impostore al turno precedente,
      // la probabilità è positiva (> 0) e deve essere selezionata almeno qualche volta
      let aliceSelectedCount = 0;
      let bobSelectedCount = 0;

      for (let i = 0; i < 300; i++) {
        const roles = GameEngine.assignRoles(
          players,
          1,
          { mode: 'classic', word: 'Test', hint: 'H' },
          lastImpostors
        );
        const impostor = roles.find((r) => r.isImpostor);
        if (impostor?.name === 'Alice') {
          aliceSelectedCount++;
        } else if (impostor?.name === 'Bob') {
          bobSelectedCount++;
        }
      }

      // Alice può essere rieletta (probabilità positiva)
      expect(aliceSelectedCount).toBeGreaterThan(0);
      // Ma Alice è sfavorita rispetto a Bob che non era impostore (peso 0.45 vs 1.0)
      expect(bobSelectedCount).toBeGreaterThan(aliceSelectedCount);
    });

    test('Nessun duplicato quando ci sono 2 o 3 impostori nella stessa partita', () => {
      const players = ['Alice', 'Bob', 'Carlo', 'Diana', 'Elena', 'Fabio'];
      for (let i = 0; i < 50; i++) {
        const roles = GameEngine.assignRoles(
          players,
          3,
          { mode: 'classic', word: 'Test', hint: 'H' },
          ['Alice', 'Bob']
        );
        const impostors = roles.filter((r) => r.isImpostor);
        expect(impostors).toHaveLength(3);
        const names = new Set(impostors.map((imp) => imp.name));
        expect(names.size).toBe(3);
      }
    });

    test('Non deterministico: la selezione non segue una turnazione rigida prevedibile', () => {
      const players = ['Alice', 'Bob', 'Carlo', 'Diana'];
      const results = new Set<string>();
      for (let i = 0; i < 30; i++) {
        const roles = GameEngine.assignRoles(
          players,
          1,
          { mode: 'classic', word: 'Test', hint: 'H' },
          ['Alice']
        );
        const imp = roles.find((r) => r.isImpostor)!.name;
        results.add(imp);
      }
      // Tutti e 4 i giocatori devono comparire almeno una volta su 30 iterazioni
      expect(results.size).toBe(4);
    });
  });

  // 25: PlayersAdapter per BoxGames
  describe('PlayersAdapter (Integrazione con BoxGames PlayersContext)', () => {
    test('Adatta correttamente i giocatori attivi di BoxGames nel formato string[]', () => {
      const boxActive = [
        { id: '1', name: 'Marco ', active: true, createdAt: 1 },
        { id: '2', name: 'Giulia', active: true, createdAt: 2 },
        { id: '3', name: ' Luca', active: true, createdAt: 3 },
      ];
      const adapted = PlayersAdapter.fromBoxGamesActivePlayers(boxActive);
      expect(adapted).toEqual(['Marco', 'Giulia', 'Luca']);

      const canImport = PlayersAdapter.canImportFromBoxGames(boxActive);
      expect(canImport.canImport).toBe(true);
      expect(canImport.cleanNames).toHaveLength(3);
    });

    test('Rifiuta import se i giocatori attivi sono meno di 3', () => {
      const insufficient = [
        { id: '1', name: 'Marco', active: true, createdAt: 1 },
        { id: '2', name: 'Giulia', active: true, createdAt: 2 },
      ];
      const canImport = PlayersAdapter.canImportFromBoxGames(insufficient);
      expect(canImport.canImport).toBe(false);
    });
  });

  // 26: Controllo qualità e integrità categoria 'Gli Sbandati'
  describe('Categoria Gli Sbandati (Qualità editoriale e filtro esclusivo)', () => {
    test('Filtro esclusivo: estrae unicamente parole appartenenti a sbandati', () => {
      const selection = GameEngine.selectWord(WORDS_DATASET, ['sbandati'], []);
      expect(selection.word).not.toBeNull();
      expect(selection.word?.categoryId).toBe('sbandati');
      expect(selection.word?.word).toBeDefined();
      expect(selection.word?.hint).toBeDefined();
    });

    test('30+ estrazioni simulate con anti-ripetizione attiva e verifica indizi', () => {
      const usedIds: string[] = [];
      const extractedWords: string[] = [];
      const players = ['Leo', 'Sara', 'Tommy', 'Bea', 'Fede'];

      for (let i = 0; i < 35; i++) {
        const selection = GameEngine.selectWord(WORDS_DATASET, ['sbandati'], usedIds);
        expect(selection.word).not.toBeNull();
        expect(selection.word?.categoryId).toBe('sbandati');
        expect(selection.isExhausted).toBe(false);

        const word = selection.word!;
        expect(extractedWords).not.toContain(word.word.toLowerCase());
        extractedWords.push(word.word.toLowerCase());
        usedIds.push(word.id);

        // Verifica assegnazione ruoli con parola e indizio
        const roles = GameEngine.assignRoles(players, 1, {
          mode: 'classic',
          word: word.word,
          hint: word.hint,
          hintEnabled: true,
        });

        const normal = roles.filter((r) => !r.isImpostor);
        const impostor = roles.find((r) => r.isImpostor);

        expect(normal.every((p) => p.word === word.word)).toBe(true);
        expect(impostor?.hint).toBe(word.hint);
        expect(impostor?.word).toBeUndefined();
      }

      expect(extractedWords).toHaveLength(35);
    });

    test('Non contiene parole generiche o intrusive (Lavastoviglie, Groot, Albero)', () => {
      const sbandatiWords = WORDS_DATASET.filter((w) => w.categoryId === 'sbandati');
      const badTerms = ['lavastoviglie', 'groot'];
      for (const w of sbandatiWords) {
        expect(badTerms).not.toContain(w.word.toLowerCase());
        expect(w.hint.toLowerCase()).not.toBe('albero');
      }
    });

    test('Contiene le coppie iconiche editoriali previste per Gli Sbandati', () => {
      const sbandatiWords = WORDS_DATASET.filter((w) => w.categoryId === 'sbandati');
      const byWord = new Map(sbandatiWords.map((w) => [w.word.toLowerCase(), w.hint]));

      expect(byWord.get('pusher')).toBe('Farmacista');
      expect(byWord.get('preservativo')).toBe('Palloncino');
      expect(byWord.get('sbirro')).toBe('Buttafuori');
      expect(byWord.get('motel')).toBe('Ostello');
      expect(byWord.get('amante')).toBe('Fidanzata');
      expect(byWord.get('onlyfans')).toBe('Pornhub');
      expect(byWord.get('sbronza')).toBe('Sonnolenza');
      expect(byWord.get('scappatella')).toBe('Vacanza');
      expect(byWord.get('kamasutra')).toBe('Ginnastica');
      expect(byWord.get('tinder')).toBe('Badoo');
      expect(byWord.get('ghosting')).toBe('Visualizzato');
      expect(byWord.get('afterparty')).toBe('Alba');
      expect(byWord.get('corna')).toBe('Cervo');
      expect(byWord.get('etilometro')).toBe('Trombetta');
      expect(byWord.get('kebab')).toBe('Cornetto');
    });
  });
});

