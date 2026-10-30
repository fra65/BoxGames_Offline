import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  BackHandler,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { GameCategory, GameManifest, GameQuestion } from '../../types/game';
import { Player } from '../../types/player';
import { SecretGamePhase } from '../../types/session';
import { usePlayers } from '../../context/PlayersContext';
import { useDeckHistory } from '../../context/DeckHistoryContext';
import { Colors, BorderRadius, Spacing } from '../../theme/colors';
import { Header } from '../common/Header';
import { Button } from '../common/Button';
import { Card } from '../common/Card';
import { Badge } from '../common/Badge';
import { ConfirmModal } from '../common/ConfirmModal';
import { NumericSelector } from './NumericSelector';
import { DeckExhaustedView } from './DeckExhaustedView';
import { getRandomMicrocopy } from '../../utils/microcopy';

interface SecretPassGameProps {
  manifest: GameManifest;
  selectedCategories: GameCategory[];
  answerType: 'numeric' | 'text';
}

export const SecretPassGame: React.FC<SecretPassGameProps> = ({
  manifest,
  selectedCategories,
  answerType,
}) => {
  const router = useRouter();
  const { pickNextProtagonist } = usePlayers();
  const { drawNextQuestionForGame, resetGameDeck } = useDeckHistory();

  // Turn states
  const [phase, setPhase] = useState<SecretGamePhase>('pass-phone');
  const [protagonist, setProtagonist] = useState<Player | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState<GameQuestion | null>(null);
  const [numericAnswer, setNumericAnswer] = useState<number | null>(null);
  const [textAnswer, setTextAnswer] = useState<string>('');
  const [turnCount, setTurnCount] = useState<number>(1);
  const [showExitConfirm, setShowExitConfirm] = useState<boolean>(false);
  const [showShuffleConfirm, setShowShuffleConfirm] = useState<boolean>(false);
  const [reshuffledNotice, setReshuffledNotice] = useState<boolean>(false);

  // Microcopy seeds
  const [microSeed, setMicroSeed] = useState<number>(() => Math.floor(Math.random() * 100));

  // Initialize a new turn
  const setupTurn = useCallback((): boolean => {
    // 1. Pick protagonist via weighted selection
    const nextPlayer = pickNextProtagonist(manifest.id);
    if (!nextPlayer) {
      return false;
    }

    // 2. Draw next question without repetition (auto-reshuffles seamlessly if all played)
    const result = drawNextQuestionForGame(manifest.id, selectedCategories);

    if (!result.question) {
      setPhase('deck-exhausted');
      return false;
    }

    if (result.wasReshuffled) {
      setReshuffledNotice(true);
      setTimeout(() => setReshuffledNotice(false), 3000);
    }

    setProtagonist(nextPlayer);
    setCurrentQuestion(result.question);
    setNumericAnswer(null);
    setTextAnswer('');
    setMicroSeed((prev) => prev + 1);
    setPhase('pass-phone');
    return true;
  }, [manifest.id, selectedCategories, pickNextProtagonist, drawNextQuestionForGame]);

  // Run initial setup ONCE on mount
  const hasInitializedRef = useRef(false);
  useEffect(() => {
    if (!hasInitializedRef.current) {
      hasInitializedRef.current = true;
      setupTurn();
    }
  }, [setupTurn]);

  // Handle hardware Android back button
  useEffect(() => {
    const onBackPress = () => {
      setShowExitConfirm(true);
      return true; // Prevent default back navigation
    };

    const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => subscription.remove();
  }, []);

  const handleExitGame = () => {
    setShowExitConfirm(false);
    router.replace('/');
  };

  const handleManualShuffle = async () => {
    setShowShuffleConfirm(false);
    await resetGameDeck(manifest.id, selectedCategories);
    setupTurn();
    Alert.alert('Mazzo Rimescolato', 'Le domande sono state rimescolate casualmente.');
  };

  const handleConfirmAnswer = () => {
    if (answerType === 'numeric' && numericAnswer === null) return;
    if (answerType === 'text' && textAnswer.trim().length === 0) return;

    Keyboard.dismiss();
    setPhase('hiding-discussion');
  };

  const handleNextTurn = () => {
    setTurnCount((prev) => prev + 1);
    setupTurn();
  };

  // Phase: Deck Exhausted fallback (only if 0 questions exist in category)
  if (phase === 'deck-exhausted') {
    return (
      <View style={styles.container}>
        <Header
          title={manifest.title}
          subtitle={`Turno #${turnCount}`}
          onBack={() => setShowExitConfirm(true)}
          accentColor={manifest.accentColor}
        />
        <DeckExhaustedView
          gameTitle={manifest.title}
          accentColor={manifest.accentColor}
          onRestart={handleManualShuffle}
          onExit={handleExitGame}
        />
        <ConfirmModal
          visible={showExitConfirm}
          title="Uscire dalla partita?"
          message="Sei sicuro di voler terminare questa sessione di gioco e tornare al menu?"
          confirmLabel="Esci"
          isDestructive
          onConfirm={handleExitGame}
          onCancel={() => setShowExitConfirm(false)}
        />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Header
        title={manifest.title}
        subtitle={`Turno #${turnCount}`}
        onBack={() => setShowExitConfirm(true)}
        accentColor={manifest.accentColor}
        rightAction={{
          icon: 'shuffle-outline',
          onPress: () => setShowShuffleConfirm(true),
        }}
      />

      {reshuffledNotice && (
        <View style={styles.reshuffledBanner}>
          <Ionicons name="shuffle" size={16} color={manifest.accentColor} />
          <Text style={[styles.reshuffledText, { color: manifest.accentColor }]}>
            Mazzo rimescolato automaticamente: si riparte!
          </Text>
        </View>
      )}

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* =========================================================================
            FASE 1: PASSA IL TELEFONO (Nessuna domanda viene renderizzata qui!)
            ========================================================================= */}
        {phase === 'pass-phone' && protagonist && (
          <View style={styles.phaseContainer}>
            <View style={styles.badgeWrapper}>
              <Badge
                label="PASSAGGIO TELEFONO"
                size="md"
                color={manifest.accentColor}
                backgroundColor={manifest.glowColor}
              />
            </View>

            <Text style={styles.microcopy}>
              {getRandomMicrocopy('passPhone', microSeed)}
            </Text>

            <View style={[styles.protagonistCard, { borderColor: manifest.accentColor }]}>
              <Ionicons name="person-circle-outline" size={64} color={manifest.accentColor} />
              <Text style={styles.protagonistPre}>È IL TURNO DI</Text>
              <Text style={[styles.protagonistName, { color: manifest.accentColor }]}>
                {protagonist.name}
              </Text>
              <Text style={styles.protagonistSub}>
                Prendi il dispositivo in mano e assicurati che nessuno stia guardando lo schermo.
              </Text>
            </View>

            <View style={styles.actionSection}>
              <Button
                title="SONO IO — MOSTRA DOMANDA"
                variant="primary"
                size="xl"
                accentColor={manifest.accentColor}
                onPress={() => setPhase('secret-question')}
                style={styles.fullBtn}
              />
            </View>
          </View>
        )}

        {/* =========================================================================
            FASE 2: DOMANDA SEGRETA (Solo il protagonista guarda lo schermo)
            ========================================================================= */}
        {phase === 'secret-question' && currentQuestion && (
          <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <View style={styles.phaseContainer}>
              <View style={styles.guardAlert}>
                <Ionicons name="eye-off-outline" size={20} color={Colors.warning} />
                <Text style={styles.guardText}>
                  {getRandomMicrocopy('secretGuard', microSeed)}
                </Text>
              </View>

              <Card
                elevated
                style={styles.questionCard}
                borderColor={manifest.borderColor}
                glowColor={manifest.glowColor}
              >
                <View style={styles.cardHeader}>
                  <Badge
                    label={currentQuestion.category}
                    size="sm"
                    color={manifest.accentColor}
                    backgroundColor={manifest.glowColor}
                  />
                  <Text style={styles.forUserLabel}>Solo per: {protagonist?.name}</Text>
                </View>

                <Text style={styles.questionText}>{currentQuestion.text}</Text>
              </Card>

              {answerType === 'numeric' ? (
                <View style={styles.inputSection}>
                  <Text style={styles.inputPrompt}>Scegli il tuo valore da 1 a 10:</Text>
                  <NumericSelector
                    value={numericAnswer}
                    onChange={(val) => setNumericAnswer(val)}
                    accentColor={manifest.accentColor}
                  />
                </View>
              ) : (
                <View style={styles.inputSection}>
                  <Text style={styles.inputPrompt}>Scrivi la tua confessione o risposta:</Text>
                  <TextInput
                    style={[
                      styles.textInput,
                      {
                        borderColor: textAnswer.trim() ? manifest.accentColor : Colors.borderLight,
                      },
                    ]}
                    multiline
                    maxLength={200}
                    placeholder="Digita qui la risposta (max 200 caratteri)..."
                    placeholderTextColor={Colors.textMuted}
                    value={textAnswer}
                    onChangeText={setTextAnswer}
                  />
                  <Text style={styles.charCounter}>{textAnswer.length} / 200</Text>
                </View>
              )}

              <View style={styles.actionSection}>
                <Button
                  title="CONFERMA E NASCONDI RISPOSTA"
                  variant="primary"
                  size="xl"
                  accentColor={manifest.accentColor}
                  disabled={
                    answerType === 'numeric'
                      ? numericAnswer === null
                      : textAnswer.trim().length === 0
                  }
                  onPress={handleConfirmAnswer}
                  style={styles.fullBtn}
                />
              </View>
            </View>
          </TouchableWithoutFeedback>
        )}

        {/* =========================================================================
            FASE 3: SEGRETO BLINDATO & DISCUSSIONE DEGLI AMICI
            (Domanda e risposta completamente nascoste)
            ========================================================================= */}
        {phase === 'hiding-discussion' && (
          <View style={styles.phaseContainer}>
            <View style={styles.badgeWrapper}>
              <Badge
                label="SEGRETO CUSTODITO"
                size="md"
                color={Colors.success}
                backgroundColor="rgba(16, 185, 129, 0.15)"
              />
            </View>

            <View style={[styles.lockedCircle, { borderColor: Colors.success }]}>
              <Ionicons name="lock-closed" size={54} color={Colors.success} />
            </View>

            <Text style={styles.lockedTitle}>Risposta Registrata!</Text>

            <Text style={styles.microcopy}>
              {getRandomMicrocopy('discussion', microSeed)}
            </Text>

            <View style={styles.instructionsBox}>
              <Text style={styles.instructionsHeader}>
                Riconsegna il telefono al gruppo
              </Text>
              <Text style={styles.instructionsBody}>
                {answerType === 'numeric'
                  ? `Tutti insieme provate a indovinare quale numero da 1 a 10 ha scelto ${protagonist?.name}. Quando avete finito di litigare, rivelate la risposta.`
                  : `Provate a indovinare cosa ha osato scrivere ${protagonist?.name}. Ognuno dica la sua ipotesi prima di rivelare la verità a schermo.`}
              </Text>
            </View>

            <View style={styles.actionSection}>
              <Button
                title="RIVELA RISPOSTA"
                variant="primary"
                size="xl"
                accentColor={manifest.accentColor}
                onPress={() => setPhase('revelation')}
                style={styles.fullBtn}
              />
            </View>
          </View>
        )}

        {/* =========================================================================
            FASE 4: RIVELAZIONE DELLA RISPOSTA
            ========================================================================= */}
        {phase === 'revelation' && currentQuestion && (
          <View style={styles.phaseContainer}>
            <View style={styles.badgeWrapper}>
              <Badge
                label="IL VERDETTO"
                size="md"
                color={manifest.accentColor}
                backgroundColor={manifest.glowColor}
              />
            </View>

            <Text style={styles.microcopy}>
              {getRandomMicrocopy('revelation', microSeed)}
            </Text>

            <Card elevated style={styles.revelationCard}>
              <Text style={styles.revelationQuestionLabel}>LA DOMANDA ERA:</Text>
              <Text style={styles.revelationQuestionText}>{currentQuestion.text}</Text>

              <View style={styles.divider} />

              <Text style={styles.revelationAnswerLabel}>
                LA RISPOSTA DI <Text style={{ color: manifest.accentColor }}>{protagonist?.name}</Text>:
              </Text>

              {answerType === 'numeric' ? (
                <View style={[styles.numericResultBox, { backgroundColor: manifest.accentColor }]}>
                  <Text style={styles.numericResultVal}>{numericAnswer}</Text>
                  <Text style={styles.numericResultMax}>/ 10</Text>
                </View>
              ) : (
                <View style={[styles.textResultBox, { borderColor: manifest.accentColor }]}>
                  <Text style={styles.textResultContent}>"{textAnswer}"</Text>
                </View>
              )}
            </Card>

            <View style={styles.actionSection}>
              <Button
                title={getRandomMicrocopy('nextTurn', microSeed)}
                variant="primary"
                size="xl"
                accentColor={manifest.accentColor}
                onPress={handleNextTurn}
                style={styles.fullBtn}
              />
            </View>
          </View>
        )}
      </ScrollView>

      {/* Manual Shuffle Confirmation Dialog */}
      <ConfirmModal
        visible={showShuffleConfirm}
        title="Rimescolare il mazzo?"
        message="Vuoi rimescolare tutte le domande di questo gioco? La rotazione ripartirà con un nuovo ordine casuale."
        confirmLabel="Rimescola"
        cancelLabel="Annulla"
        onConfirm={handleManualShuffle}
        onCancel={() => setShowShuffleConfirm(false)}
      />

      {/* Exit Confirmation Dialog */}
      <ConfirmModal
        visible={showExitConfirm}
        title="Uscire dalla partita?"
        message="Sei sicuro di voler interrompere la partita? I progressi del turno corrente non saranno conservati."
        confirmLabel="Esci dal gioco"
        cancelLabel="Rimani"
        isDestructive
        onConfirm={handleExitGame}
        onCancel={() => setShowExitConfirm(false)}
      />
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  reshuffledBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.surfaceElevated,
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  reshuffledText: {
    fontSize: 12,
    fontWeight: '700',
  },
  scrollContent: {
    padding: Spacing.xl,
    flexGrow: 1,
    justifyContent: 'center',
  },
  phaseContainer: {
    alignItems: 'center',
    width: '100%',
  },
  badgeWrapper: {
    marginBottom: Spacing.md,
  },
  microcopy: {
    fontSize: 16,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Spacing.xl,
    fontStyle: 'italic',
    paddingHorizontal: Spacing.md,
    lineHeight: 22,
  },
  actionSection: {
    width: '100%',
    maxWidth: 380,
    marginTop: Spacing.xxl,
  },
  fullBtn: {
    width: '100%',
  },

  // Protagonist Card (Fase 1)
  protagonistCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing.xxl,
    alignItems: 'center',
    width: '100%',
    maxWidth: 380,
    borderWidth: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 5,
  },
  protagonistPre: {
    fontSize: 13,
    fontWeight: '800',
    color: Colors.textSecondary,
    letterSpacing: 1,
    marginTop: Spacing.md,
  },
  protagonistName: {
    fontSize: 36,
    fontWeight: '900',
    letterSpacing: -0.5,
    marginVertical: Spacing.sm,
    textAlign: 'center',
  },
  protagonistSub: {
    fontSize: 14,
    color: Colors.textMuted,
    textAlign: 'center',
    lineHeight: 20,
    marginTop: Spacing.xs,
  },

  // Question Card (Fase 2)
  guardAlert: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: 'rgba(245, 158, 11, 0.1)',
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.3)',
    maxWidth: 380,
    width: '100%',
  },
  guardText: {
    fontSize: 13,
    color: Colors.warning,
    fontWeight: '700',
    flex: 1,
  },
  questionCard: {
    width: '100%',
    maxWidth: 380,
    marginBottom: Spacing.xl,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  forUserLabel: {
    fontSize: 12,
    color: Colors.textMuted,
    fontWeight: '700',
  },
  questionText: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.text,
    lineHeight: 28,
  },
  inputSection: {
    width: '100%',
    maxWidth: 380,
    alignItems: 'center',
  },
  inputPrompt: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textSecondary,
    marginBottom: Spacing.md,
    textAlign: 'center',
  },
  textInput: {
    backgroundColor: Colors.surfaceElevated,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    fontSize: 16,
    color: Colors.text,
    width: '100%',
    minHeight: 110,
    maxHeight: 180,
    textAlignVertical: 'top',
    borderWidth: 1.5,
  },
  charCounter: {
    fontSize: 12,
    color: Colors.textMuted,
    alignSelf: 'flex-end',
    marginTop: Spacing.xs,
  },

  // Locked Secret (Fase 3)
  lockedCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: Colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    marginBottom: Spacing.lg,
  },
  lockedTitle: {
    fontSize: 26,
    fontWeight: '900',
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  instructionsBox: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    width: '100%',
    maxWidth: 380,
  },
  instructionsHeader: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.text,
    marginBottom: Spacing.xs,
    textAlign: 'center',
  },
  instructionsBody: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 21,
    textAlign: 'center',
  },

  // Revelation (Fase 4)
  revelationCard: {
    width: '100%',
    maxWidth: 380,
  },
  revelationQuestionLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: Colors.textMuted,
    letterSpacing: 0.5,
    marginBottom: Spacing.xs,
  },
  revelationQuestionText: {
    fontSize: 17,
    fontWeight: '600',
    color: Colors.textSecondary,
    lineHeight: 24,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: Spacing.lg,
  },
  revelationAnswerLabel: {
    fontSize: 13,
    fontWeight: '800',
    color: Colors.text,
    letterSpacing: 0.5,
    marginBottom: Spacing.md,
  },
  numericResultBox: {
    borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 4,
  },
  numericResultVal: {
    fontSize: 48,
    fontWeight: '900',
    color: '#0E1015',
  },
  numericResultMax: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0E1015',
    opacity: 0.7,
    marginTop: 14,
  },
  textResultBox: {
    backgroundColor: Colors.surfaceElevated,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    borderWidth: 1.5,
  },
  textResultContent: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
    lineHeight: 26,
    fontStyle: 'italic',
  },
});
