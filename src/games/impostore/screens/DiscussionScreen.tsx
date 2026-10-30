import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { THEME } from '../theme';
import { GameMode, QuestionPair } from '../types';

interface DiscussionScreenProps {
  mode: GameMode;
  startingSpeaker: string;
  questionPair: QuestionPair | null;
  onRevealImpostors: () => void;
  onAbortGame: () => void;
}

export const DiscussionScreen: React.FC<DiscussionScreenProps> = ({
  mode,
  startingSpeaker,
  questionPair,
  onRevealImpostors,
  onAbortGame,
}) => {
  // In modalità domanda: 'readyToRevealQuestion' -> poi premuto "Rivela Domanda" -> 'discussion'
  const [isQuestionRevealed, setIsQuestionRevealed] = useState<boolean>(mode === 'classic');

  const handleRevealImpostorsClick = () => {
    const alertTitle = mode === 'classic' ? 'Rivela impostori' : 'Avete finito di votare?';
    const alertMsg =
      mode === 'classic'
        ? 'Sei sicuro? Verranno rivelati gli impostori e la partita terminerà.'
        : 'Rivelando gli impostori terminerete la partita e scoprirete le due domande.';

    Alert.alert(alertTitle, alertMsg, [
      { text: 'Annulla', style: 'cancel' },
      {
        text: 'Rivela impostori',
        style: 'destructive',
        onPress: onRevealImpostors,
      },
    ]);
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.exitIconButton}
          activeOpacity={0.7}
          onPress={onAbortGame}
          accessibilityLabel="Abbandona partita"
          accessibilityRole="button"
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
        >
          <Ionicons name="close" size={22} color={THEME.colors.textSecondary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {mode === 'classic'
            ? 'DISCUSSIONE'
            : !isQuestionRevealed
            ? 'TUTTI PRONTI'
            : 'DISCUSSIONE & BLUFF'}
        </Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Caso Modalità Domanda: Fase 1 - Prima di svelare la domanda originale */}
        {mode === 'question' && !isQuestionRevealed ? (
          <View style={styles.readyPhaseContainer}>
            <View style={styles.iconCircle}>
              <MaterialCommunityIcons name="clipboard-check-outline" size={54} color={THEME.colors.accentCyan} />
            </View>

            <Text style={styles.readyTitle}>Tutti hanno ricevuto la domanda!</Text>
            <Text style={styles.readySubtitle}>
              Assicuratevi che ognuno abbia annotato privatamente la propria risposta numerica (nelle note del telefono o su carta).
            </Text>

            <View style={styles.infoBox}>
              <Ionicons name="information-circle-outline" size={22} color={THEME.colors.warning} />
              <Text style={styles.infoBoxText}>
                Quando tutti sono pronti con il proprio numero segreto, premi il pulsante per scoprire la domanda comune.
              </Text>
            </View>

            {/* UNICO PULSANTE PRINCIPALE IN QUESTA FASE: RIVELA DOMANDA */}
            <TouchableOpacity
              style={styles.revealQuestionButton}
              activeOpacity={0.85}
              onPress={() => setIsQuestionRevealed(true)}
            >
              <Ionicons name="sparkles" size={22} color="#FFF" style={{ marginRight: 8 }} />
              <Text style={styles.revealQuestionButtonText}>RIVELA DOMANDA</Text>
            </TouchableOpacity>
          </View>
        ) : (
          /* Fase di Discussione (Sia Classic che Question dopo rivelazione) */
          <View style={styles.discussionPhaseContainer}>
            <View style={styles.statusBadge}>
              <Text style={styles.statusBadgeText}>DISCUSSIONE IN CORSO</Text>
            </View>

            {/* In modalità Classica: mostra chi inizia a parlare */}
            {mode === 'classic' && (
              <View style={styles.speakerCard}>
                <Ionicons name="megaphone-outline" size={28} color={THEME.colors.primaryLight} />
                <View style={{ marginLeft: 12, flex: 1 }}>
                  <Text style={styles.speakerLabel}>Inizia a parlare:</Text>
                  <Text style={styles.speakerName}>{startingSpeaker}</Text>
                </View>
              </View>
            )}

            {/* In modalità Domanda: mostra ben visibile la domanda originale */}
            {mode === 'question' && isQuestionRevealed && (
              <View style={styles.questionCard}>
                <View style={styles.questionCardHeader}>
                  <MaterialCommunityIcons name="bullhorn-outline" size={20} color={THEME.colors.accentCyan} />
                  <Text style={styles.questionCardLabel}>DOMANDA ORIGINALE</Text>
                </View>
                <Text style={styles.questionText}>{questionPair?.normalQuestion}</Text>
              </View>
            )}

            {/* Regole discussione dal vivo */}
            <View style={styles.rulesCard}>
              <Text style={styles.rulesCardTitle}>COME SI GIOCA ADESSO:</Text>
              {mode === 'classic' ? (
                <>
                  <Text style={styles.ruleItem}>
                    1. A turno, ogni giocatore pronuncia una singola parola o frase legata alla parola segreta.
                  </Text>
                  <Text style={styles.ruleItem}>
                    2. L&apos;impostore non conosce la parola e deve provare a mimetizzarsi!
                  </Text>
                  <Text style={styles.ruleItem}>
                    3. Discutete liberamente dal vivo e votate chi secondo voi è l&apos;impostore.
                  </Text>
                </>
              ) : (
                <>
                  <Text style={styles.ruleItem}>
                    1. Rivelate tutti ad alta voce il vostro numero annotato in precedenza.
                  </Text>
                  <Text style={styles.ruleItem}>
                    2. L&apos;impostore scopre la domanda originale solo ora e deve inventarsi una scusa credibile per giustificare il suo numero!
                  </Text>
                  <Text style={styles.ruleItem}>
                    3. Confrontate le spiegazioni e votate dal vivo chi è l&apos;infiltrato.
                  </Text>
                </>
              )}
            </View>

            {/* Pulsante Rosso: RIVELA IMPOSTORI (compare SOLO DOPO la domanda in modalità B) */}
            <TouchableOpacity
              style={styles.revealImpostorsBtn}
              activeOpacity={0.85}
              onPress={handleRevealImpostorsClick}
            >
              <MaterialCommunityIcons name="incognito" size={24} color="#FFF" style={{ marginRight: 8 }} />
              <Text style={styles.revealImpostorsBtnText}>RIVELA IMPOSTORI</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: THEME.spacing.md,
    paddingTop: THEME.spacing.md,
    paddingBottom: THEME.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: THEME.colors.surfaceBorder,
  },
  exitIconButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: THEME.colors.surfaceElevated,
    borderWidth: 1,
    borderColor: THEME.colors.surfaceBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerSpacer: {
    width: 36,
  },
  headerTitle: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 1,
  },
  scrollContent: {
    padding: THEME.spacing.md,
    paddingBottom: THEME.spacing.xxl,
  },
  readyPhaseContainer: {
    alignItems: 'center',
    paddingVertical: THEME.spacing.xl,
  },
  iconCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: THEME.colors.surfaceElevated,
    borderWidth: 2,
    borderColor: THEME.colors.accentCyan,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: THEME.spacing.lg,
  },
  readyTitle: {
    color: '#FFF',
    fontSize: 26,
    fontWeight: '900',
    textAlign: 'center',
  },
  readySubtitle: {
    color: THEME.colors.textSecondary,
    fontSize: 15,
    textAlign: 'center',
    marginTop: THEME.spacing.sm,
    lineHeight: 22,
    paddingHorizontal: THEME.spacing.md,
  },
  infoBox: {
    flexDirection: 'row',
    backgroundColor: '#2A2312',
    borderColor: THEME.colors.warning,
    borderWidth: 1,
    padding: THEME.spacing.md,
    borderRadius: THEME.radii.md,
    marginVertical: THEME.spacing.xl,
    gap: 10,
    alignItems: 'center',
  },
  infoBoxText: {
    color: '#FDE68A',
    fontSize: 13,
    flex: 1,
    lineHeight: 18,
    fontWeight: '600',
  },
  revealQuestionButton: {
    backgroundColor: THEME.colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: THEME.spacing.xl,
    borderRadius: THEME.radii.md,
    width: '100%',
    shadowColor: THEME.colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 6,
  },
  revealQuestionButtonText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 1,
  },
  discussionPhaseContainer: {
    alignItems: 'center',
  },
  statusBadge: {
    backgroundColor: '#0F2634',
    borderColor: THEME.colors.accentCyan,
    borderWidth: 1,
    paddingHorizontal: THEME.spacing.md,
    paddingVertical: 4,
    borderRadius: THEME.radii.full,
    marginBottom: THEME.spacing.lg,
  },
  statusBadgeText: {
    color: THEME.colors.accentCyan,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1,
  },
  speakerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.colors.surface,
    padding: THEME.spacing.md,
    borderRadius: THEME.radii.lg,
    borderWidth: 1,
    borderColor: THEME.colors.primary,
    width: '100%',
    marginBottom: THEME.spacing.md,
  },
  speakerLabel: {
    color: THEME.colors.textSecondary,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  speakerName: {
    color: THEME.colors.primaryLight,
    fontSize: 24,
    fontWeight: '900',
  },
  questionCard: {
    backgroundColor: THEME.colors.surface,
    borderRadius: THEME.radii.lg,
    padding: THEME.spacing.lg,
    borderWidth: 1.5,
    borderColor: THEME.colors.accentCyan,
    width: '100%',
    marginBottom: THEME.spacing.md,
    alignItems: 'center',
  },
  questionCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: THEME.spacing.xs,
  },
  questionCardLabel: {
    color: THEME.colors.accentCyan,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1,
  },
  questionText: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: '800',
    textAlign: 'center',
    lineHeight: 28,
    marginVertical: THEME.spacing.sm,
  },
  rulesCard: {
    backgroundColor: THEME.colors.surfaceElevated,
    borderRadius: THEME.radii.lg,
    padding: THEME.spacing.md,
    width: '100%',
    borderWidth: 1,
    borderColor: THEME.colors.surfaceBorder,
    marginBottom: THEME.spacing.xl,
  },
  rulesCardTitle: {
    color: THEME.colors.textSecondary,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: THEME.spacing.sm,
  },
  ruleItem: {
    color: '#CBD5E1',
    fontSize: 13,
    lineHeight: 20,
    marginBottom: 6,
  },
  revealImpostorsBtn: {
    backgroundColor: THEME.colors.danger,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: THEME.radii.md,
    width: '100%',
    shadowColor: THEME.colors.danger,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 6,
  },
  revealImpostorsBtnText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 1,
  },
});

