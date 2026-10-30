import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Pressable,
  BackHandler,
  AppState,
  AppStateStatus,
} from 'react-native';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { THEME } from '../theme';
import { PlayerRole } from '../types';

interface PassPhoneSecretProps {
  playerRole: PlayerRole;
  playerIndex: number;
  totalPlayers: number;
  mode: 'classic' | 'question';
  onNextPlayer: () => void;
  isLastPlayer: boolean;
  onAbortGame: () => void;
}

export const PassPhoneSecret: React.FC<PassPhoneSecretProps> = ({
  playerRole,
  playerIndex,
  totalPlayers,
  mode,
  onNextPlayer,
  isLastPlayer,
  onAbortGame,
}) => {
  // Stati interni: 'waitingPlayer' -> 'readyToPress' -> (press in/out controlla isHolding)
  const [isReady, setIsReady] = useState(false);
  const [isHolding, setIsHolding] = useState(false);

  const handleAbort = useCallback(() => {
    setIsHolding(false);
    onAbortGame();
  }, [onAbortGame]);

  // Android BackHandler: attiva la conferma di abbandono round e impedisce di tornare ai ruoli precedenti
  useEffect(() => {
    const backAction = () => {
      handleAbort();
      return true;
    };

    const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);
    return () => backHandler.remove();
  }, [handleAbort]);

  // Monitora AppState: se l'app va in background, nasconde immediatamente il segreto
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextAppState: AppStateStatus) => {
      if (nextAppState.match(/inactive|background/)) {
        setIsHolding(false);
      }
    });
    return () => subscription.remove();
  }, []);

  const handleNext = () => {
    setIsHolding(false);
    setIsReady(false);
    onNextPlayer();
  };

  // 1. Schermata neutra: "Passa il telefono a [Nome]"
  if (!isReady) {
    return (
      <View style={styles.container}>
        <View style={styles.topHeader}>
          <TouchableOpacity
            style={styles.exitIconButton}
            activeOpacity={0.7}
            onPress={handleAbort}
            accessibilityLabel="Abbandona partita"
            accessibilityRole="button"
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <Ionicons name="close" size={22} color={THEME.colors.textSecondary} />
          </TouchableOpacity>

          <View style={styles.badgeContainer}>
            <Text style={styles.badgeText}>
              GIOCATORE {playerIndex + 1} DI {totalPlayers}
            </Text>
          </View>

          <View style={styles.headerSpacer} />
        </View>

        <View style={styles.neutralCard}>
          <MaterialCommunityIcons name="cellphone-sound" size={64} color={THEME.colors.primaryLight} />
          <Text style={styles.neutralTitle}>Passa lo smartphone a</Text>
          <Text style={styles.playerName}>{playerRole.name}</Text>
          <Text style={styles.neutralSubtitle}>
            Assicurati che gli altri non stiano guardando lo schermo.
          </Text>
        </View>

        <TouchableOpacity
          style={styles.primaryButton}
          activeOpacity={0.8}
          onPress={() => setIsReady(true)}
        >
          <Ionicons name="checkmark-circle-outline" size={24} color="#FFF" style={{ marginRight: 8 }} />
          <Text style={styles.primaryButtonText}>Sono {playerRole.name}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // 2. Schermata dell'impronta con tieni premuto
  return (
    <View style={styles.container}>
      <View style={styles.topHeader}>
        <TouchableOpacity
          style={styles.exitIconButton}
          activeOpacity={0.7}
          onPress={handleAbort}
          accessibilityLabel="Abbandona partita"
          accessibilityRole="button"
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
        >
          <Ionicons name="close" size={22} color={THEME.colors.textSecondary} />
        </TouchableOpacity>

        <View style={styles.badgeContainer}>
          <Text style={styles.badgeText}>
            TURNO DI: {playerRole.name.toUpperCase()} ({playerIndex + 1}/{totalPlayers})
          </Text>
        </View>

        <View style={styles.headerSpacer} />
      </View>

      {/* Area del segreto mostrato solo durante la pressione */}
      <View style={[styles.secretArea, isHolding && styles.secretAreaRevealed]}>
        {isHolding ? (
          <View style={styles.secretContent}>
            {mode === 'classic' ? (
              playerRole.isImpostor ? (
                <View style={styles.impostorBox}>
                  <View style={styles.impostorPill}>
                    <MaterialCommunityIcons name="incognito" size={24} color="#FFF" />
                    <Text style={styles.impostorPillText}>SEI L’IMPOSTORE!</Text>
                  </View>
                  <Text style={styles.secretSub}>Non conosci la parola segreta.</Text>

                  {playerRole.hint ? (
                    <View style={styles.hintBox}>
                      <Text style={styles.hintLabel}>IL TUO INDIZIO:</Text>
                      <Text style={styles.hintValue}>{playerRole.hint}</Text>
                    </View>
                  ) : (
                    <Text style={styles.noHintText}>Nessun indizio attivo per questa partita.</Text>
                  )}
                </View>
              ) : (
                <View style={styles.normalBox}>
                  <Text style={styles.secretSub}>LA PAROLA SEGRETA È:</Text>
                  <Text style={styles.secretWord}>{playerRole.word}</Text>
                  <Text style={styles.roleSubtext}>Sei un giocatore normale. Trova l&apos;impostore!</Text>
                </View>
              )
            ) : (
              // Question Mode
              playerRole.isImpostor ? (
                <View style={styles.impostorBox}>
                  <View style={styles.impostorPill}>
                    <MaterialCommunityIcons name="incognito" size={24} color="#FFF" />
                    <Text style={styles.impostorPillText}>SEI L’IMPOSTORE!</Text>
                  </View>
                  <Text style={styles.secretSub}>Ecco la tua domanda alternativa:</Text>
                  <View style={styles.questionCard}>
                    <Text style={styles.questionText}>{playerRole.question}</Text>
                  </View>
                  <Text style={styles.noteTip}>
                    Annota mentalmente o sulle note del tuo telefono la tua risposta numerica.
                  </Text>
                </View>
              ) : (
                <View style={styles.normalBox}>
                  <Text style={styles.secretSub}>LA TUA DOMANDA SEGRETA:</Text>
                  <View style={styles.questionCard}>
                    <Text style={styles.questionText}>{playerRole.question}</Text>
                  </View>
                  <Text style={styles.noteTip}>
                    Annota mentalmente o sulle note del tuo telefono la tua risposta numerica.
                  </Text>
                </View>
              )
            )}
          </View>
        ) : (
          <View style={styles.holdingPlaceholder}>
            <MaterialCommunityIcons name="eye-off-outline" size={48} color={THEME.colors.textMuted} />
            <Text style={styles.placeholderTitle}>Segreto nascosto</Text>
            <Text style={styles.placeholderSubtitle}>
              Tieni premuto il pulsante dell’impronta qui sotto per visualizzare il tuo ruolo.
            </Text>
          </View>
        )}
      </View>

      {/* Pulsante Impronta Digitale */}
      <View style={styles.fingerprintWrapper}>
        <Pressable
          style={({ pressed }) => [
            styles.fingerprintButton,
            pressed && styles.fingerprintButtonPressed,
          ]}
          onPressIn={() => setIsHolding(true)}
          onPressOut={() => setIsHolding(false)}
          onTouchEnd={() => setIsHolding(false)}
          onTouchCancel={() => setIsHolding(false)}
        >
          <MaterialCommunityIcons
            name="fingerprint"
            size={72}
            color={isHolding ? THEME.colors.accentCyan : THEME.colors.primaryLight}
          />
        </Pressable>
        <Text style={styles.fingerprintLabel}>
          {isHolding ? 'RILASCIA PER NASCONDERE' : 'TIENI PREMUTO PER SCOPRIRE'}
        </Text>
      </View>

      {/* Pulsante Passa il Telefono (avanza solo su click esplicito) */}
      <TouchableOpacity
        style={styles.nextButton}
        activeOpacity={0.8}
        onPress={handleNext}
      >
        <Text style={styles.nextButtonText}>
          {isLastPlayer ? 'TUTTI PRONTI' : 'PASSA IL TELEFONO'}
        </Text>
        <Ionicons name="arrow-forward" size={20} color="#FFF" style={{ marginLeft: 8 }} />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
    paddingVertical: THEME.spacing.lg,
    paddingHorizontal: THEME.spacing.md,
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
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
  badgeContainer: {
    alignSelf: 'center',
    backgroundColor: THEME.colors.surfaceElevated,
    paddingHorizontal: THEME.spacing.md,
    paddingVertical: THEME.spacing.xs,
    borderRadius: THEME.radii.full,
    borderWidth: 1,
    borderColor: THEME.colors.surfaceBorder,
  },
  badgeText: {
    color: THEME.colors.textSecondary,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
  },
  neutralCard: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: THEME.colors.surface,
    padding: THEME.spacing.xl,
    borderRadius: THEME.radii.lg,
    borderWidth: 1,
    borderColor: THEME.colors.surfaceBorder,
    marginVertical: THEME.spacing.xl,
  },
  neutralTitle: {
    color: THEME.colors.textSecondary,
    fontSize: 16,
    marginTop: THEME.spacing.md,
  },
  playerName: {
    color: THEME.colors.text,
    fontSize: 32,
    fontWeight: '800',
    marginTop: THEME.spacing.xs,
    textAlign: 'center',
  },
  neutralSubtitle: {
    color: THEME.colors.textMuted,
    fontSize: 14,
    textAlign: 'center',
    marginTop: THEME.spacing.md,
    lineHeight: 20,
  },
  primaryButton: {
    backgroundColor: THEME.colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: THEME.spacing.md,
    borderRadius: THEME.radii.md,
    shadowColor: THEME.colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  primaryButtonText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '700',
  },
  secretArea: {
    flex: 1,
    backgroundColor: THEME.colors.surface,
    borderRadius: THEME.radii.lg,
    borderWidth: 1,
    borderColor: THEME.colors.surfaceBorder,
    marginVertical: THEME.spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    padding: THEME.spacing.lg,
  },
  secretAreaRevealed: {
    borderColor: THEME.colors.primaryLight,
    backgroundColor: THEME.colors.surfaceElevated,
  },
  holdingPlaceholder: {
    alignItems: 'center',
    paddingHorizontal: THEME.spacing.md,
  },
  placeholderTitle: {
    color: THEME.colors.textMuted,
    fontSize: 18,
    fontWeight: '700',
    marginTop: THEME.spacing.sm,
  },
  placeholderSubtitle: {
    color: THEME.colors.textMuted,
    fontSize: 13,
    textAlign: 'center',
    marginTop: THEME.spacing.xs,
    lineHeight: 18,
  },
  secretContent: {
    width: '100%',
    alignItems: 'center',
  },
  impostorBox: {
    alignItems: 'center',
    width: '100%',
  },
  impostorPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.colors.danger,
    paddingHorizontal: THEME.spacing.md,
    paddingVertical: THEME.spacing.sm,
    borderRadius: THEME.radii.full,
    marginBottom: THEME.spacing.sm,
  },
  impostorPillText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '900',
    marginLeft: 6,
    letterSpacing: 1,
  },
  secretSub: {
    color: THEME.colors.textSecondary,
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: THEME.spacing.sm,
  },
  hintBox: {
    backgroundColor: '#3B1D28',
    borderColor: THEME.colors.danger,
    borderWidth: 1,
    padding: THEME.spacing.md,
    borderRadius: THEME.radii.md,
    alignItems: 'center',
    marginTop: THEME.spacing.sm,
    width: '100%',
  },
  hintLabel: {
    color: THEME.colors.dangerLight,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1,
  },
  hintValue: {
    color: '#FFF',
    fontSize: 22,
    fontWeight: '800',
    marginTop: 4,
  },
  noHintText: {
    color: THEME.colors.textMuted,
    fontSize: 13,
    fontStyle: 'italic',
    marginTop: THEME.spacing.sm,
  },
  normalBox: {
    alignItems: 'center',
    width: '100%',
  },
  secretWord: {
    color: THEME.colors.accentCyan,
    fontSize: 32,
    fontWeight: '900',
    textAlign: 'center',
    marginVertical: THEME.spacing.sm,
  },
  roleSubtext: {
    color: THEME.colors.textSecondary,
    fontSize: 13,
    textAlign: 'center',
  },
  questionCard: {
    backgroundColor: THEME.colors.surface,
    padding: THEME.spacing.md,
    borderRadius: THEME.radii.md,
    borderWidth: 1,
    borderColor: THEME.colors.primaryLight,
    width: '100%',
    marginVertical: THEME.spacing.sm,
  },
  questionText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 26,
  },
  noteTip: {
    color: THEME.colors.warning,
    fontSize: 12,
    textAlign: 'center',
    fontWeight: '600',
    marginTop: THEME.spacing.xs,
  },
  fingerprintWrapper: {
    alignItems: 'center',
    marginVertical: THEME.spacing.md,
  },
  fingerprintButton: {
    width: 104,
    height: 104,
    borderRadius: 52,
    backgroundColor: THEME.colors.surfaceElevated,
    borderWidth: 2,
    borderColor: THEME.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: THEME.colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 6,
  },
  fingerprintButtonPressed: {
    backgroundColor: THEME.colors.primary,
    borderColor: THEME.colors.accentCyan,
    transform: [{ scale: 0.95 }],
  },
  fingerprintLabel: {
    color: THEME.colors.textSecondary,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
    marginTop: THEME.spacing.sm,
  },
  nextButton: {
    backgroundColor: THEME.colors.surfaceElevated,
    borderColor: THEME.colors.surfaceBorder,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: THEME.spacing.md,
    borderRadius: THEME.radii.md,
  },
  nextButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});

