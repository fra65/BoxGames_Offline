import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { THEME } from '../theme';
import { GameHistory } from '../types';

interface SettingsScreenProps {
  history: GameHistory;
  onResetHistory: () => void;
  onResetPlayers: () => void;
  onBack: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  history,
  onResetHistory,
  onResetPlayers,
  onBack,
}) => {
  const handleResetHistory = () => {
    Alert.alert(
      'Reset Storico Anti-Ripetizione',
      'Vuoi azzerare lo storico dei contenuti già giocati? Le parole e domande già usate potranno essere nuovamente estratte.',
      [
        { text: 'Annulla', style: 'cancel' },
        {
          text: 'Sì, azzera storico',
          style: 'destructive',
          onPress: onResetHistory,
        },
      ]
    );
  };

  const handleResetPlayers = () => {
    Alert.alert(
      'Ripristina Giocatori Predefiniti',
      'Vuoi ripristinare la lista dei giocatori predefinita (Marco, Giulia, Luca, Chiara, Matteo)?',
      [
        { text: 'Annulla', style: 'cancel' },
        {
          text: 'Ripristina',
          style: 'destructive',
          onPress: onResetPlayers,
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={onBack}>
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>IMPOSTAZIONI</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Storico Anti-Ripetizione */}
        <View style={styles.cardBox}>
          <View style={styles.cardHeader}>
            <Ionicons name="time-outline" size={22} color={THEME.colors.primaryLight} />
            <Text style={styles.cardTitle}>STORICO & ANTI-RIPETIZIONE</Text>
          </View>
          <Text style={styles.cardDesc}>
            L’app esclude automaticamente le parole e le domande già estratte o scartate, per garantire sempre contenuti inediti.
          </Text>

          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statNumber}>{history.usedWordIds.length}</Text>
              <Text style={styles.statLabel}>Parole usate</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statNumber}>{history.usedQuestionIds.length}</Text>
              <Text style={styles.statLabel}>Domande usate</Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.dangerOutlineBtn}
            activeOpacity={0.8}
            onPress={handleResetHistory}
          >
            <Ionicons name="refresh-circle-outline" size={20} color={THEME.colors.danger} />
            <Text style={styles.dangerOutlineBtnText}>AZZERA STORICO CONTENUTI</Text>
          </TouchableOpacity>
        </View>

        {/* Gestione Giocatori */}
        <View style={styles.cardBox}>
          <View style={styles.cardHeader}>
            <Ionicons name="people-outline" size={22} color={THEME.colors.accentCyan} />
            <Text style={styles.cardTitle}>GRUPPO GIOCATORI</Text>
          </View>
          <Text style={styles.cardDesc}>
            I nomi dei giocatori vengono salvati automaticamente per essere riutilizzati nelle partite future.
          </Text>

          <TouchableOpacity
            style={styles.secondaryBtn}
            activeOpacity={0.8}
            onPress={handleResetPlayers}
          >
            <Ionicons name="reload-outline" size={18} color={THEME.colors.textSecondary} />
            <Text style={styles.secondaryBtnText}>Ripristina nomi predefiniti</Text>
          </TouchableOpacity>
        </View>

        {/* Info App & Offline */}
        <View style={styles.cardBox}>
          <View style={styles.cardHeader}>
            <MaterialCommunityIcons name="shield-check-outline" size={22} color={THEME.colors.success} />
            <Text style={styles.cardTitle}>APP STANDALONE OFFLINE</Text>
          </View>
          <Text style={styles.cardDesc}>
            Questa applicazione è progettata per funzionare al 100% senza connessione Internet:
          </Text>

          <View style={styles.bulletList}>
            <Text style={styles.bulletItem}>• Funziona in modalità aereo e offline totale</Text>
            <Text style={styles.bulletItem}>• Zero chiamate a server, API esterne o cloud</Text>
            <Text style={styles.bulletItem}>• Oltre 1.500 parole e 500 coppie di domande integrate</Text>
            <Text style={styles.bulletItem}>• Nessun account, nessuna profilazione, nessuna pubblicità</Text>
            <Text style={styles.bulletItem}>• Un solo smartphone passato tra i giocatori</Text>
          </View>

          <View style={styles.versionBox}>
            <Text style={styles.versionLabel}>Versione Applicazione:</Text>
            <Text style={styles.versionValue}>1.0.0 (Build APK Standalone)</Text>
          </View>
        </View>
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
  backButton: {
    width: 40,
    height: 40,
    borderRadius: THEME.radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 1,
  },
  scrollContent: {
    padding: THEME.spacing.md,
    gap: THEME.spacing.md,
  },
  cardBox: {
    backgroundColor: THEME.colors.surface,
    borderRadius: THEME.radii.lg,
    padding: THEME.spacing.md,
    borderWidth: 1,
    borderColor: THEME.colors.surfaceBorder,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: THEME.spacing.xs,
  },
  cardTitle: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 1,
  },
  cardDesc: {
    color: THEME.colors.textSecondary,
    fontSize: 13,
    lineHeight: 18,
    marginTop: 4,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginVertical: THEME.spacing.md,
  },
  statBox: {
    flex: 1,
    backgroundColor: THEME.colors.surfaceElevated,
    padding: 12,
    borderRadius: THEME.radii.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: THEME.colors.surfaceBorder,
  },
  statNumber: {
    color: THEME.colors.primaryLight,
    fontSize: 26,
    fontWeight: '900',
  },
  statLabel: {
    color: THEME.colors.textMuted,
    fontSize: 11,
    fontWeight: '700',
    marginTop: 2,
  },
  dangerOutlineBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: THEME.colors.danger,
    backgroundColor: '#2F121C',
    paddingVertical: 12,
    borderRadius: THEME.radii.md,
    gap: 6,
  },
  dangerOutlineBtnText: {
    color: THEME.colors.dangerLight,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: THEME.colors.surfaceElevated,
    borderWidth: 1,
    borderColor: THEME.colors.surfaceBorder,
    paddingVertical: 12,
    borderRadius: THEME.radii.md,
    marginTop: THEME.spacing.md,
    gap: 8,
  },
  secondaryBtnText: {
    color: THEME.colors.textSecondary,
    fontSize: 13,
    fontWeight: '700',
  },
  bulletList: {
    marginTop: THEME.spacing.sm,
    gap: 4,
  },
  bulletItem: {
    color: '#CBD5E1',
    fontSize: 12,
    lineHeight: 18,
  },
  versionBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: THEME.colors.surfaceBorder,
    marginTop: THEME.spacing.md,
    paddingTop: THEME.spacing.sm,
  },
  versionLabel: {
    color: THEME.colors.textMuted,
    fontSize: 12,
  },
  versionValue: {
    color: THEME.colors.accentCyan,
    fontSize: 12,
    fontWeight: '700',
  },
});

