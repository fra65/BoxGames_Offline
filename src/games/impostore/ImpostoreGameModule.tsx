import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { View, StyleSheet, ActivityIndicator, Alert, BackHandler } from 'react-native';
import { StatusBar } from 'expo-status-bar';

import { THEME } from './theme';
import {
  CustomCategory,
  GameHistory,
  GameMode,
  GameSettings,
  PlayerRole,
  QuestionPair,
  WordItem,
} from './types';
import { DEFAULT_CATEGORIES } from './data/categories';
import { WORDS_DATASET } from './data/words';
import { QUESTIONS_DATASET } from './data/questions';
import { DEFAULT_PLAYERS, DEFAULT_SETTINGS, StorageService } from './services/storage';
import { GameEngine } from './engine/gameEngine';
import { PlayersAdapter } from './services/playersAdapter';
import { usePlayers } from '../../context/PlayersContext';

import { HomeScreen } from './screens/HomeScreen';
import { SetupScreen } from './screens/SetupScreen';
import { PassPhoneSecret } from './components/PassPhoneSecret';
import { DiscussionScreen } from './screens/DiscussionScreen';
import { RevealScreen } from './screens/RevealScreen';
import { CustomCategoriesScreen } from './screens/CustomCategoriesScreen';
import { SettingsScreen } from './screens/SettingsScreen';

export type ImpostoreAppScreen =
  | 'home'
  | 'setup'
  | 'distribution'
  | 'discussion'
  | 'reveal'
  | 'customCategories'
  | 'settings';

interface ImpostoreGameModuleProps {
  onExitToBoxGames: () => void;
}

export const ImpostoreGameModule: React.FC<ImpostoreGameModuleProps> = ({
  onExitToBoxGames,
}) => {
  const [isLoading, setIsLoading] = useState(true);

  // Integrazione con giocatori BoxGames
  const { activePlayers } = usePlayers();
  const boxActiveNames = useMemo(
    () => PlayersAdapter.fromBoxGamesActivePlayers(activePlayers),
    [activePlayers]
  );

  // Dati persistenti del modulo
  const [settings, setSettings] = useState<GameSettings>(DEFAULT_SETTINGS);
  const [history, setHistory] = useState<GameHistory>({ usedWordIds: [], usedQuestionIds: [] });
  const [customCategories, setCustomCategories] = useState<CustomCategory[]>([]);

  // Storico recente degli impostori per estrazione ponderata (nessuna turnazione rigida, ripetizioni consentite ma sfavorite)
  const [lastImpostorNames, setLastImpostorNames] = useState<string[]>([]);

  // Stato navigazione interna
  const [currentScreen, setCurrentScreen] = useState<ImpostoreAppScreen>('home');
  const [activeMode, setActiveMode] = useState<GameMode>('classic');

  // Stato sessione di gioco attiva
  const [currentRoles, setCurrentRoles] = useState<PlayerRole[]>([]);
  const [currentWordItem, setCurrentWordItem] = useState<WordItem | null>(null);
  const [currentQuestionPair, setCurrentQuestionPair] = useState<QuestionPair | null>(null);
  const [distributionIndex, setDistributionIndex] = useState(0);
  const [startingSpeaker, setStartingSpeaker] = useState('');

  // Caricamento iniziale dei dati persistenti
  useEffect(() => {
    async function initData() {
      try {
        const wordIds = WORDS_DATASET.map((w) => w.id);
        const questionIds = QUESTIONS_DATASET.map((q) => q.id);
        await StorageService.checkAndRunMigration(wordIds, questionIds, WORDS_DATASET);

        const [savedSettings, savedHistory, savedCustom] = await Promise.all([
          StorageService.loadSettings(),
          StorageService.loadHistory(),
          StorageService.loadCustomCategories(),
        ]);

        // Se l'utente non ha mai configurato giocatori specifici nell'impostore ma ha già configurato giocatori in BoxGames
        let finalSettings = savedSettings;
        if (
          savedSettings.players.length === DEFAULT_PLAYERS.length &&
          savedSettings.players.every((p, i) => p === DEFAULT_PLAYERS[i]) &&
          boxActiveNames.length >= 3
        ) {
          finalSettings = {
            ...savedSettings,
            players: boxActiveNames,
            impostorCount: Math.min(
              savedSettings.impostorCount,
              GameEngine.getMaxImpostors(boxActiveNames.length)
            ),
          };
        }

        setSettings(finalSettings);
        setHistory(savedHistory);
        setCustomCategories(savedCustom);
      } catch (e) {
        console.warn('[ImpostoreModule] Errore inizializzazione dati:', e);
      } finally {
        setIsLoading(false);
      }
    }
    initData();
  }, [boxActiveNames]);

  // Gestione Android BackHandler
  useEffect(() => {
    const onBackPress = () => {
      if (currentScreen === 'home') {
        onExitToBoxGames();
        return true;
      }

      if (
        currentScreen === 'distribution' ||
        currentScreen === 'discussion' ||
        currentScreen === 'reveal'
      ) {
        promptAbortGame();
        return true;
      }

      if (
        currentScreen === 'setup' ||
        currentScreen === 'customCategories' ||
        currentScreen === 'settings'
      ) {
        setCurrentScreen('home');
        return true;
      }

      return false;
    };

    const sub = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => sub.remove();
  }, [currentScreen, onExitToBoxGames]);

  // Richiesta di conferma per abbandono partita da qualunque fase attiva
  const promptAbortGame = useCallback(() => {
    Alert.alert(
      'Abbandona partita',
      'Vuoi abbandonare la partita? Il round in corso verrà annullato.',
      [
        { text: 'Continua a giocare', style: 'cancel' },
        {
          text: 'Abbandona partita',
          style: 'destructive',
          onPress: () => confirmAbortGame(),
        },
      ]
    );
  }, []);

  // Annulla il round corrente e torna a configurazione (preservando giocatori e categorie)
  const confirmAbortGame = () => {
    setCurrentRoles([]);
    setCurrentWordItem(null);
    setCurrentQuestionPair(null);
    setDistributionIndex(0);
    setStartingSpeaker('');
    setCurrentScreen('setup');
  };

  // Seleziona modalità dalla Home
  const handleSelectMode = (mode: GameMode) => {
    setActiveMode(mode);
    setCurrentScreen('setup');
  };

  // Salva impostazioni
  const handleSaveSettings = async (updated: GameSettings) => {
    setSettings(updated);
    await StorageService.saveSettings(updated);
  };

  // Tutte le parole disponibili (integrate + custom)
  const getAllWords = (): WordItem[] => {
    const customWords = customCategories.flatMap((c) => c.words);
    return [...WORDS_DATASET, ...customWords];
  };

  // Tutte le domande disponibili (integrate + custom)
  const getAllQuestions = (): QuestionPair[] => {
    const customQuestions = customCategories.flatMap((c) => c.questions);
    return [...QUESTIONS_DATASET, ...customQuestions];
  };

  // Avvio partita da Setup
  const handleStartGameFromSetup = async (updatedSettings: GameSettings) => {
    const activeCatIds =
      activeMode === 'classic'
        ? updatedSettings.classicCategories
        : updatedSettings.questionCategories.filter((id) => id !== 'sbandati');

    if (activeMode === 'classic') {
      const allWords = getAllWords();
      const selection = GameEngine.selectWord(allWords, activeCatIds, history.usedWordIds);

      if (selection.isExhausted) {
        Alert.alert(
          'Contenuti esauriti',
          'Hai completato tutte le parole per le categorie selezionate! Puoi azzerare lo storico nelle impostazioni per rigiocarle, o abilitare altre categorie.',
          [
            { text: 'Ok' },
            {
              text: 'Azzera storico ora',
              onPress: async () => {
                await StorageService.resetHistory();
                setHistory({ ...history, usedWordIds: [] });
                const retry = GameEngine.selectWord(allWords, activeCatIds, []);
                if (retry.word) {
                  await setupClassicSession(retry.word, updatedSettings, []);
                }
              },
            },
          ]
        );
        return;
      }

      if (!selection.word) {
        Alert.alert('Nessun contenuto', 'Nessuna parola trovata nelle categorie selezionate.');
        return;
      }

      await setupClassicSession(selection.word, updatedSettings, history.usedWordIds);
    } else {
      // Question Mode
      const allQuestions = getAllQuestions();
      const selection = GameEngine.selectQuestionPair(
        allQuestions,
        activeCatIds,
        history.usedQuestionIds
      );

      if (selection.isExhausted) {
        Alert.alert(
          'Contenuti esauriti',
          'Hai completato tutte le coppie di domande per le categorie selezionate! Puoi azzerare lo storico nelle impostazioni per rigiocarle.',
          [
            { text: 'Ok' },
            {
              text: 'Azzera storico ora',
              onPress: async () => {
                await StorageService.resetHistory();
                setHistory({ ...history, usedQuestionIds: [] });
                const retry = GameEngine.selectQuestionPair(allQuestions, activeCatIds, []);
                if (retry.pair) {
                  await setupQuestionSession(retry.pair, updatedSettings, []);
                }
              },
            },
          ]
        );
        return;
      }

      if (!selection.pair) {
        Alert.alert('Nessun contenuto', 'Nessuna domanda trovata nelle categorie selezionate.');
        return;
      }

      await setupQuestionSession(selection.pair, updatedSettings, history.usedQuestionIds);
    }
  };

  const setupClassicSession = async (
    word: WordItem,
    currentConf: GameSettings,
    currentUsedWordIds: string[]
  ) => {
    setCurrentWordItem(word);
    setCurrentQuestionPair(null);

    // Assegna ruoli usando estrazione casuale ponderata non deterministica
    const roles = GameEngine.assignRoles(
      currentConf.players,
      currentConf.impostorCount,
      {
        mode: 'classic',
        word: word.word,
        hint: word.hint,
        hintEnabled: currentConf.classicHintEnabled,
      },
      lastImpostorNames
    );
    setCurrentRoles(roles);

    // Salva i nomi degli impostori estratti in questa partita per sfavorirli leggermente nella successiva
    const extractedImpostors = roles.filter((r) => r.isImpostor).map((r) => r.name);
    setLastImpostorNames(extractedImpostors);

    // Salva nello storico
    const norm = GameEngine.normalizeWord(word.word);
    const allWords = getAllWords();
    const matchingIds = allWords
      .filter((w) => GameEngine.normalizeWord(w.word) === norm)
      .map((w) => w.id);
    const newUsed = Array.from(new Set([...currentUsedWordIds, word.id, ...matchingIds]));
    if (newUsed.length !== currentUsedWordIds.length) {
      const updated = { ...history, usedWordIds: newUsed };
      setHistory(updated);
      await StorageService.saveHistory(updated);
    }

    setStartingSpeaker(GameEngine.getRandomStartingPlayer(currentConf.players));
    setDistributionIndex(0);
    setCurrentScreen('distribution');
  };

  const setupQuestionSession = async (
    pair: QuestionPair,
    currentConf: GameSettings,
    currentUsedQuestionIds: string[]
  ) => {
    setCurrentQuestionPair(pair);
    setCurrentWordItem(null);

    // Assegna ruoli usando estrazione casuale ponderata non deterministica
    const roles = GameEngine.assignRoles(
      currentConf.players,
      currentConf.impostorCount,
      {
        mode: 'question',
        normalQuestion: pair.normalQuestion,
        impostorQuestion: pair.impostorQuestion,
      },
      lastImpostorNames
    );
    setCurrentRoles(roles);

    // Salva i nomi degli impostori estratti in questa partita per sfavorirli leggermente nella successiva
    const extractedImpostors = roles.filter((r) => r.isImpostor).map((r) => r.name);
    setLastImpostorNames(extractedImpostors);

    // Salva subito nello storico
    if (!currentUsedQuestionIds.includes(pair.id)) {
      const updated = {
        ...history,
        usedQuestionIds: [...currentUsedQuestionIds, pair.id],
      };
      setHistory(updated);
      await StorageService.saveHistory(updated);
    }

    setStartingSpeaker(GameEngine.getRandomStartingPlayer(currentConf.players));
    setDistributionIndex(0);
    setCurrentScreen('distribution');
  };

  // Avanzamento durante la distribuzione
  const handleNextDistributionPlayer = () => {
    if (distributionIndex < currentRoles.length - 1) {
      setDistributionIndex((prev) => prev + 1);
    } else {
      setCurrentScreen('discussion');
    }
  };

  // Reset storico
  const handleResetHistory = async () => {
    await StorageService.resetHistory();
    setHistory({ usedWordIds: [], usedQuestionIds: [] });
    Alert.alert('Storico azzerato', 'Tutti i contenuti sono nuovamente disponibili.');
  };

  // Reset giocatori predefiniti
  const handleResetPlayers = async () => {
    const updated = { ...settings, players: DEFAULT_PLAYERS };
    await handleSaveSettings(updated);
    Alert.alert('Ripristinati', 'Lista giocatori ripristinata con successo.');
  };

  // Salvataggio categorie personalizzate
  const handleSaveCustomCategories = async (updated: CustomCategory[]) => {
    setCustomCategories(updated);
    await StorageService.saveCustomCategories(updated);
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={THEME.colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.rootContainer}>
      <StatusBar style="light" />

      {currentScreen === 'home' && (
        <HomeScreen
          onSelectMode={handleSelectMode}
          onOpenCustomCategories={() => setCurrentScreen('customCategories')}
          onOpenSettings={() => setCurrentScreen('settings')}
          onBackToBoxGames={onExitToBoxGames}
        />
      )}

      {currentScreen === 'setup' && (
        <SetupScreen
          mode={activeMode}
          settings={settings}
          categories={DEFAULT_CATEGORIES}
          customCategories={customCategories}
          boxGamesPlayers={boxActiveNames}
          onSaveSettings={handleSaveSettings}
          onStartGame={handleStartGameFromSetup}
          onBack={() => setCurrentScreen('home')}
        />
      )}

      {currentScreen === 'distribution' && currentRoles[distributionIndex] && (
        <PassPhoneSecret
          key={`dist_${distributionIndex}`}
          playerRole={currentRoles[distributionIndex]}
          playerIndex={distributionIndex}
          totalPlayers={currentRoles.length}
          mode={activeMode}
          onNextPlayer={handleNextDistributionPlayer}
          isLastPlayer={distributionIndex === currentRoles.length - 1}
          onAbortGame={promptAbortGame}
        />
      )}

      {currentScreen === 'discussion' && (
        <DiscussionScreen
          mode={activeMode}
          startingSpeaker={startingSpeaker}
          questionPair={currentQuestionPair}
          onRevealImpostors={() => setCurrentScreen('reveal')}
          onAbortGame={promptAbortGame}
        />
      )}

      {currentScreen === 'reveal' && (
        <RevealScreen
          mode={activeMode}
          roles={currentRoles}
          wordItem={currentWordItem}
          questionPair={currentQuestionPair}
          onNewGame={() => handleStartGameFromSetup(settings)}
          onHome={() => {
            confirmAbortGame();
            setCurrentScreen('home');
          }}
          onAbortGame={promptAbortGame}
        />
      )}

      {currentScreen === 'customCategories' && (
        <CustomCategoriesScreen
          customCategories={customCategories}
          onSaveCategories={handleSaveCustomCategories}
          onBack={() => setCurrentScreen('home')}
        />
      )}

      {currentScreen === 'settings' && (
        <SettingsScreen
          history={history}
          onResetHistory={handleResetHistory}
          onResetPlayers={handleResetPlayers}
          onBack={() => setCurrentScreen('home')}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  rootContainer: {
    flex: 1,
    backgroundColor: THEME.colors.background,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: THEME.colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

