import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { usePlayers } from '../src/context/PlayersContext';
import { useDeckHistory } from '../src/context/DeckHistoryContext';
import { clearAllBoxGamesData } from '../src/core/storage';
import { Colors, BorderRadius, Spacing } from '../src/theme/colors';
import { Header } from '../src/components/common/Header';
import { ConfirmModal } from '../src/components/common/ConfirmModal';

export default function SettingsScreen() {
  const router = useRouter();
  const { resetSelectionHistory } = usePlayers();
  const { resetAllDecks } = useDeckHistory();

  const [confirmType, setConfirmType] = useState<'reset-selections' | 'reset-decks' | 'clear-all' | null>(
    null
  );

  const handleAction = async () => {
    if (confirmType === 'reset-selections') {
      await resetSelectionHistory();
      Alert.alert('Completato', 'Storico delle estrazioni ponderate azzerato.');
    } else if (confirmType === 'reset-decks') {
      await resetAllDecks();
      Alert.alert('Completato', 'Storico di tutte le domande azzerato.');
    } else if (confirmType === 'clear-all') {
      await clearAllBoxGamesData();
      Alert.alert('Ripristino effettuato', 'Tutti i dati locali sono stati cancellati.');
      router.replace('/');
    }
    setConfirmType(null);
  };

  return (
    <View style={styles.container}>
      <Header title="Impostazioni" onBack={() => router.back()} />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Reset Section */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>GESTIONE DATI & SESSIONI</Text>

          <TouchableOpacity
            style={styles.settingRow}
            onPress={() => setConfirmType('reset-selections')}
          >
            <View style={styles.rowLeft}>
              <View style={[styles.iconCircle, { backgroundColor: 'rgba(245, 158, 11, 0.15)' }]}>
                <Ionicons name="people-circle-outline" size={20} color={Colors.warning} />
              </View>
              <View>
                <Text style={styles.rowTitle}>Azzera estrazioni giocatori</Text>
                <Text style={styles.rowSubtitle}>Reimposta i pesi della selezione casuale</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.settingRow}
            onPress={() => setConfirmType('reset-decks')}
          >
            <View style={styles.rowLeft}>
              <View style={[styles.iconCircle, { backgroundColor: 'rgba(6, 182, 212, 0.15)' }]}>
                <Ionicons name="albums-outline" size={20} color={Colors.cpp.primary} />
              </View>
              <View>
                <Text style={styles.rowTitle}>Rimescola tutti i mazzi</Text>
                <Text style={styles.rowSubtitle}>Ripristina tutte le domande già giocate</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.settingRow, styles.dangerRow]}
            onPress={() => setConfirmType('clear-all')}
          >
            <View style={styles.rowLeft}>
              <View style={[styles.iconCircle, { backgroundColor: 'rgba(239, 68, 68, 0.15)' }]}>
                <Ionicons name="trash-outline" size={20} color={Colors.danger} />
              </View>
              <View>
                <Text style={[styles.rowTitle, { color: Colors.danger }]}>
                  Ripristina impostazioni di fabbrica
                </Text>
                <Text style={styles.rowSubtitle}>Cancella giocatori, categorie e storico</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={18} color={Colors.danger} />
          </TouchableOpacity>
        </View>

        {/* Info Box */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>INFORMAZIONI APP</Text>

          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Applicazione</Text>
              <Text style={styles.infoValue}>Box Games</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Versione</Text>
              <Text style={styles.infoValue}>1.0.0 (Release Android APK)</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Connettività</Text>
              <Text style={[styles.infoValue, { color: Colors.success }]}>100% Offline</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Privacy</Text>
              <Text style={styles.infoValue}>Zero tracciamento • Nessuna API</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Architettura</Text>
              <Text style={styles.infoValue}>Expo Router • Modulare per Impostore</Text>
            </View>
          </View>
        </View>

        <View style={styles.aboutCard}>
          <Text style={styles.aboutTitle}>Box Games Platform</Text>
          <Text style={styles.aboutText}>
            Pensato per gruppi di amici che vogliono divertirsi senza complicazioni: niente account, nessuna pubblicità, nessun abbonamento. Un solo telefono gira tra i partecipanti.
          </Text>
        </View>
      </ScrollView>

      {/* Confirmation Dialogs */}
      <ConfirmModal
        visible={confirmType === 'reset-selections'}
        title="Azzerare storico estrazioni?"
        message="I conteggi delle selezioni di tutti i giocatori verranno azzerati per tutti i giochi."
        confirmLabel="Azzera"
        onConfirm={handleAction}
        onCancel={() => setConfirmType(null)}
      />

      <ConfirmModal
        visible={confirmType === 'reset-decks'}
        title="Rimescolare tutti i mazzi?"
        message="Tutte le domande già viste torneranno disponibili nei mazzi di gioco."
        confirmLabel="Rimescola"
        onConfirm={handleAction}
        onCancel={() => setConfirmType(null)}
      />

      <ConfirmModal
        visible={confirmType === 'clear-all'}
        title="Ripristinare l'app?"
        message="TUTTI i dati (nomi giocatori, preferenze di categoria, storici) verranno cancellati in modo irreversibile."
        confirmLabel="Cancella tutto"
        isDestructive
        onConfirm={handleAction}
        onCancel={() => setConfirmType(null)}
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
  },
  section: {
    marginBottom: Spacing.xl,
  },
  sectionHeader: {
    fontSize: 12,
    fontWeight: '800',
    color: Colors.textMuted,
    letterSpacing: 0.5,
    marginBottom: Spacing.sm,
    paddingHorizontal: Spacing.xs,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  dangerRow: {
    borderColor: 'rgba(239, 68, 68, 0.3)',
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    flex: 1,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.text,
  },
  rowSubtitle: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  infoCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  infoLabel: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.text,
  },
  aboutCard: {
    backgroundColor: Colors.surfaceElevated,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    marginTop: Spacing.sm,
  },
  aboutTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  aboutText: {
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 19,
  },
});

