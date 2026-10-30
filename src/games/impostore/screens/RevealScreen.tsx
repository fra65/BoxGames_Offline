import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { THEME } from '../theme';
import { GameMode, PlayerRole, QuestionPair, WordItem } from '../types';

interface RevealScreenProps {
  mode: GameMode;
  roles: PlayerRole[];
  wordItem: WordItem | null;
  questionPair: QuestionPair | null;
  onNewGame: () => void;
  onHome: () => void;
  onAbortGame: () => void;
}

export const RevealScreen: React.FC<RevealScreenProps> = ({
  mode,
  roles,
  wordItem,
  questionPair,
  onNewGame,
  onHome,
  onAbortGame,
}) => {
  const impostors = roles.filter((r) => r.isImpostor);
  const normalPlayers = roles.filter((r) => !r.isImpostor);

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
        <View style={styles.headerTitleRow}>
          <MaterialCommunityIcons name="trophy-outline" size={24} color={THEME.colors.warning} />
          <Text style={styles.headerTitle}>ESITO DELLA PARTITA</Text>
        </View>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Impostori svelati */}
        <View style={styles.impostorSection}>
          <Text style={styles.sectionHeading}>
            {impostors.length === 1 ? "L'IMPOSTORE ERA:" : 'GLI IMPOSTORI ERANO:'}
          </Text>

          <View style={styles.impostorList}>
            {impostors.map((imp) => (
              <View key={imp.name} style={styles.impostorCard}>
                <MaterialCommunityIcons name="incognito" size={32} color={THEME.colors.dangerLight} />
                <Text style={styles.impostorName}>{imp.name}</Text>
                <View style={styles.impostorBadge}>
                  <Text style={styles.impostorBadgeText}>IMPOSTORE</Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Dettagli segreti svelati */}
        {mode === 'classic' ? (
          <View style={styles.detailsCard}>
            <Text style={styles.detailsHeading}>LA PAROLA SEGRETA ERA:</Text>
            <Text style={styles.secretWord}>{wordItem?.word}</Text>

            {wordItem?.hint && (
              <View style={styles.hintBox}>
                <Text style={styles.hintLabel}>Indizio dato agli impostori:</Text>
                <Text style={styles.hintValue}>{wordItem.hint}</Text>
              </View>
            )}
          </View>
        ) : (
          <View style={styles.detailsCard}>
            <View style={styles.questionBlock}>
              <View style={styles.questionTag}>
                <Text style={styles.questionTagText}>DOMANDA DEI GIOCATORI NORMALI</Text>
              </View>
              <Text style={styles.questionText}>{questionPair?.normalQuestion}</Text>
            </View>

            <View style={[styles.questionBlock, styles.impostorQuestionBlock]}>
              <View style={[styles.questionTag, { backgroundColor: '#831843' }]}>
                <Text style={[styles.questionTagText, { color: '#F472B6' }]}>
                  DOMANDA ALTERNATIVA DEGLI IMPOSTORI
                </Text>
              </View>
              <Text style={styles.questionText}>{questionPair?.impostorQuestion}</Text>
            </View>
          </View>
        )}

        {/* Giocatori Normali */}
        <View style={styles.normalsSection}>
          <Text style={styles.normalsSectionTitle}>Giocatori normali:</Text>
          <View style={styles.normalsList}>
            {normalPlayers.map((p) => (
              <View key={p.name} style={styles.normalChip}>
                <Ionicons name="person-outline" size={14} color={THEME.colors.textSecondary} />
                <Text style={styles.normalChipText}>{p.name}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Footer Azioni */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.newGameBtn} activeOpacity={0.85} onPress={onNewGame}>
          <Ionicons name="refresh" size={20} color="#FFF" style={{ marginRight: 8 }} />
          <Text style={styles.newGameBtnText}>NUOVA PARTITA</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.homeBtn} activeOpacity={0.8} onPress={onHome}>
          <Ionicons name="home-outline" size={20} color={THEME.colors.textSecondary} style={{ marginRight: 8 }} />
          <Text style={styles.homeBtnText}>TORNA ALLA HOME</Text>
        </TouchableOpacity>
      </View>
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
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
  scrollContent: {
    padding: THEME.spacing.md,
    paddingBottom: 160,
  },
  impostorSection: {
    alignItems: 'center',
    marginVertical: THEME.spacing.md,
  },
  sectionHeading: {
    color: THEME.colors.dangerLight,
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 1.5,
    marginBottom: THEME.spacing.md,
  },
  impostorList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
    width: '100%',
  },
  impostorCard: {
    backgroundColor: '#2F121C',
    borderColor: THEME.colors.danger,
    borderWidth: 1.5,
    borderRadius: THEME.radii.lg,
    paddingVertical: THEME.spacing.md,
    paddingHorizontal: THEME.spacing.lg,
    alignItems: 'center',
    minWidth: 140,
    shadowColor: THEME.colors.danger,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  impostorName: {
    color: '#FFF',
    fontSize: 22,
    fontWeight: '900',
    marginTop: 6,
  },
  impostorBadge: {
    backgroundColor: THEME.colors.danger,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: THEME.radii.full,
    marginTop: 6,
  },
  impostorBadgeText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1,
  },
  detailsCard: {
    backgroundColor: THEME.colors.surface,
    borderRadius: THEME.radii.xl,
    padding: THEME.spacing.lg,
    marginVertical: THEME.spacing.md,
    borderWidth: 1,
    borderColor: THEME.colors.surfaceBorder,
    alignItems: 'center',
  },
  detailsHeading: {
    color: THEME.colors.textSecondary,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1,
  },
  secretWord: {
    color: THEME.colors.accentCyan,
    fontSize: 32,
    fontWeight: '900',
    textAlign: 'center',
    marginVertical: THEME.spacing.sm,
  },
  hintBox: {
    backgroundColor: THEME.colors.surfaceElevated,
    paddingHorizontal: THEME.spacing.md,
    paddingVertical: 8,
    borderRadius: THEME.radii.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: THEME.spacing.xs,
  },
  hintLabel: {
    color: THEME.colors.textMuted,
    fontSize: 12,
  },
  hintValue: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '700',
  },
  questionBlock: {
    backgroundColor: THEME.colors.surfaceElevated,
    borderRadius: THEME.radii.md,
    padding: THEME.spacing.md,
    width: '100%',
    marginBottom: THEME.spacing.md,
    borderWidth: 1,
    borderColor: THEME.colors.surfaceBorder,
  },
  impostorQuestionBlock: {
    borderColor: '#BE185D',
    backgroundColor: '#1E121E',
  },
  questionTag: {
    backgroundColor: '#312E81',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: THEME.radii.full,
    marginBottom: 6,
  },
  questionTagText: {
    color: THEME.colors.primaryLight,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  questionText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 22,
  },
  normalsSection: {
    marginTop: THEME.spacing.sm,
    alignItems: 'center',
  },
  normalsSectionTitle: {
    color: THEME.colors.textMuted,
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 6,
  },
  normalsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
  },
  normalChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.colors.surface,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: THEME.radii.full,
    borderWidth: 1,
    borderColor: THEME.colors.surfaceBorder,
    gap: 6,
  },
  normalChipText: {
    color: THEME.colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: THEME.colors.surface,
    padding: THEME.spacing.md,
    borderTopWidth: 1,
    borderTopColor: THEME.colors.surfaceBorder,
    gap: 8,
  },
  newGameBtn: {
    backgroundColor: THEME.colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: THEME.radii.md,
    shadowColor: THEME.colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  newGameBtnText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 1,
  },
  homeBtn: {
    backgroundColor: THEME.colors.surfaceElevated,
    borderColor: THEME.colors.surfaceBorder,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: THEME.radii.md,
  },
  homeBtnText: {
    color: THEME.colors.textSecondary,
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});

