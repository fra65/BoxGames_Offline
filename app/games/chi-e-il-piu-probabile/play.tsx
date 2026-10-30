import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { View, Text, StyleSheet, BackHandler, ScrollView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { GameCategory, GameQuestion } from '../../../src/types/game';
import { getGameManifest } from '../../../src/registry/gamesRegistry';
import { useDeckHistory } from '../../../src/context/DeckHistoryContext';
import { Colors, BorderRadius, Spacing } from '../../../src/theme/colors';
import { Header } from '../../../src/components/common/Header';
import { Button } from '../../../src/components/common/Button';
import { Card } from '../../../src/components/common/Card';
import { Badge } from '../../../src/components/common/Badge';
import { ConfirmModal } from '../../../src/components/common/ConfirmModal';
import { DeckExhaustedView } from '../../../src/components/game/DeckExhaustedView';
import { getRandomMicrocopy } from '../../../src/utils/microcopy';

export default function ChiEIlPiuProbabilePlayScreen() {
  const router = useRouter();
  const manifest = getGameManifest('chi-e-il-piu-probabile');
  const { getGameCategoryPreferences, drawNextQuestionForGame, resetGameDeck } = useDeckHistory();

  const [currentQuestion, setCurrentQuestion] = useState<GameQuestion | null>(null);
  const [isExhausted, setIsExhausted] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [showShuffleConfirm, setShowShuffleConfirm] = useState(false);
  const [microSeed, setMicroSeed] = useState(() => Math.floor(Math.random() * 100));

  const selectedCategories: GameCategory[] = useMemo(
    () => (manifest ? getGameCategoryPreferences(manifest.id) : []),
    [manifest, getGameCategoryPreferences]
  );

  const loadNextQuestion = useCallback(() => {
    if (!manifest) return;
    const result = drawNextQuestionForGame(manifest.id, selectedCategories);
    if (!result.question) {
      setIsExhausted(true);
    } else {
      setCurrentQuestion(result.question);
      setIsExhausted(false);
      setMicroSeed((s) => s + 1);
    }
  }, [manifest, selectedCategories, drawNextQuestionForGame]);

  const hasLoadedRef = useRef(false);
  useEffect(() => {
    if (!hasLoadedRef.current) {
      hasLoadedRef.current = true;
      loadNextQuestion();
    }
  }, [loadNextQuestion]);

  // Back button handler
  useEffect(() => {
    const onBack = () => {
      setShowExitConfirm(true);
      return true;
    };
    const sub = BackHandler.addEventListener('hardwareBackPress', onBack);
    return () => sub.remove();
  }, []);

  const handleExit = () => {
    setShowExitConfirm(false);
    router.replace('/');
  };

  const handleManualShuffle = async () => {
    if (!manifest) return;
    setShowShuffleConfirm(false);
    await resetGameDeck(manifest.id, selectedCategories);
    loadNextQuestion();
    Alert.alert('Mazzo Rimescolato', 'Le domande sono state rimescolate casualmente.');
  };

  const handleNext = () => {
    loadNextQuestion();
  };

  if (!manifest) {
    return (
      <View style={styles.container}>
        <Text style={{ color: Colors.danger }}>Gioco non trovato</Text>
      </View>
    );
  }

  if (isExhausted) {
    return (
      <View style={styles.container}>
        <Header
          title={manifest.title}
          subtitle="Puntate il dito!"
          onBack={() => setShowExitConfirm(true)}
          accentColor={manifest.accentColor}
        />
        <DeckExhaustedView
          gameTitle={manifest.title}
          accentColor={manifest.accentColor}
          onRestart={handleManualShuffle}
          onExit={handleExit}
        />
        <ConfirmModal
          visible={showExitConfirm}
          title="Uscire dal gioco?"
          message="Vuoi terminare la sessione e tornare al menu principale?"
          confirmLabel="Esci"
          isDestructive
          onConfirm={handleExit}
          onCancel={() => setShowExitConfirm(false)}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Header
        title={manifest.title}
        subtitle="Puntate il dito!"
        onBack={() => setShowExitConfirm(true)}
        accentColor={manifest.accentColor}
        rightAction={{
          icon: 'shuffle-outline',
          onPress: () => setShowShuffleConfirm(true),
        }}
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.centerBox}>
          {currentQuestion && (
            <Badge
              label={currentQuestion.category}
              size="md"
              color={manifest.accentColor}
              backgroundColor={manifest.glowColor}
              style={styles.categoryBadge}
            />
          )}

          <Card
            elevated
            borderColor={manifest.borderColor}
            glowColor={manifest.glowColor}
            style={styles.card}
          >
            <View style={styles.iconCircle}>
              <Ionicons name="hand-right" size={32} color={manifest.accentColor} />
            </View>

            <Text style={styles.questionText}>{currentQuestion?.text}</Text>

            <View style={styles.callout}>
              <Ionicons name="megaphone-outline" size={20} color={manifest.accentColor} />
              <Text style={[styles.calloutText, { color: manifest.accentColor }]}>
                {getRandomMicrocopy('groupPrompt', microSeed)}
              </Text>
            </View>
          </Card>
        </View>
      </ScrollView>

      {/* Big Action Button */}
      <View style={styles.footer}>
        <Button
          title="PROSSIMA DOMANDA"
          variant="primary"
          size="xl"
          accentColor={manifest.accentColor}
          onPress={handleNext}
          style={styles.nextBtn}
        />
      </View>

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

      {/* Exit Confirmation Modal */}
      <ConfirmModal
        visible={showExitConfirm}
        title="Uscire dal gioco?"
        message="Vuoi terminare la sessione e tornare al menu principale?"
        confirmLabel="Esci"
        cancelLabel="Rimani"
        isDestructive
        onConfirm={handleExit}
        onCancel={() => setShowExitConfirm(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    padding: Spacing.xl,
    flexGrow: 1,
    justifyContent: 'center',
    paddingBottom: 110,
  },
  centerBox: {
    alignItems: 'center',
    width: '100%',
  },
  categoryBadge: {
    marginBottom: Spacing.lg,
  },
  card: {
    width: '100%',
    maxWidth: 400,
    padding: Spacing.xxl,
    alignItems: 'center',
    borderWidth: 2,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xl,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  questionText: {
    fontSize: 26,
    fontWeight: '900',
    color: Colors.text,
    textAlign: 'center',
    lineHeight: 36,
    letterSpacing: -0.5,
    marginBottom: Spacing.xxl,
  },
  callout: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.surfaceElevated,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  calloutText: {
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.lg,
    backgroundColor: Colors.surfaceElevated,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  nextBtn: {
    width: '100%',
  },
});
