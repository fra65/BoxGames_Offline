import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { usePlayers } from '../src/context/PlayersContext';
import { getAllGames } from '../src/registry/gamesRegistry';
import { Colors, BorderRadius, Spacing } from '../src/theme/colors';
import { GameCard } from '../src/components/home/GameCard';
import { Badge } from '../src/components/common/Badge';

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { activePlayers } = usePlayers();
  const games = getAllGames();

  const handleSelectGame = (gameId: string) => {
    if (gameId === 'impostore') {
      router.push('/games/impostore' as any);
    } else {
      router.push(`/games/${gameId}/category-select` as any);
    }
  };

  return (
    <View style={[styles.container, { paddingTop: Math.max(insets.top, 16) }]}>
      {/* Top Bar with brand & actions */}
      <View style={styles.topBar}>
        <View style={styles.brandContainer}>
          <View style={styles.logoBadge}>
            <Ionicons name="dice" size={24} color={Colors.primary} />
          </View>
          <View>
            <Text style={styles.brandTitle}>BOX GAMES</Text>
            <Text style={styles.brandSlogan}>Party game offline per serate disastrose</Text>
          </View>
        </View>

        <View style={styles.headerActions}>
          <TouchableOpacity
            activeOpacity={0.7}
            style={styles.actionBtn}
            onPress={() => router.push('/settings')}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons name="settings-outline" size={22} color={Colors.textSecondary} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Players Quick Bar */}
      <TouchableOpacity
        activeOpacity={0.8}
        style={styles.playersBar}
        onPress={() => router.push('/players')}
      >
        <View style={styles.playersLeft}>
          <View style={styles.playerIconCircle}>
            <Ionicons name="people" size={18} color={Colors.primary} />
          </View>
          <View>
            <Text style={styles.playersBarTitle}>Partecipanti alla sessione</Text>
            <Text style={styles.playersBarSubtitle}>
              {activePlayers.length === 0
                ? 'Nessun giocatore attivo! Clicca per aggiungerne'
                : `${activePlayers.length} attivi: ${activePlayers.map((p) => p.name).slice(0, 3).join(', ')}${
                    activePlayers.length > 3 ? ` + altri ${activePlayers.length - 3}` : ''
                  }`}
            </Text>
          </View>
        </View>

        <View style={styles.playersRight}>
          <Badge
            label={`${activePlayers.length} / 15+`}
            size="sm"
            color={activePlayers.length >= 2 ? Colors.success : Colors.warning}
            backgroundColor={
              activePlayers.length >= 2 ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)'
            }
          />
          <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
        </View>
      </TouchableOpacity>

      {/* Games Catalog */}
      <ScrollView
        contentContainerStyle={[styles.gamesScroll, { paddingBottom: insets.bottom + 24 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Scegli il gioco</Text>
          <Text style={styles.sectionSubtitle}>Un solo telefono condiviso • 100% offline</Text>
        </View>

        {games.map((manifest) => (
          <GameCard
            key={manifest.id}
            manifest={manifest}
            playerCount={activePlayers.length}
            onPress={() => handleSelectGame(manifest.id)}
          />
        ))}

        <View style={styles.footerNote}>
          <Ionicons name="shield-checkmark-outline" size={16} color={Colors.textMuted} />
          <Text style={styles.footerNoteText}>
            Nessun dato personale viene salvato online. Tutto rimane sul tuo telefono.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.md,
  },
  brandContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  logoBadge: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: Colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: Colors.borderLight,
  },
  brandTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: Colors.text,
    letterSpacing: 0.5,
  },
  brandSlogan: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  actionBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  playersBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.surface,
    marginHorizontal: Spacing.xl,
    marginBottom: Spacing.lg,
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  playersLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    flex: 1,
  },
  playerIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playersBarTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.text,
  },
  playersBarSubtitle: {
    fontSize: 12,
    color: Colors.textSecondary,
    maxWidth: 200,
  },
  playersRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  gamesScroll: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.sm,
  },
  sectionHeader: {
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.text,
    letterSpacing: -0.3,
  },
  sectionSubtitle: {
    fontSize: 13,
    color: Colors.textMuted,
    marginTop: 2,
  },
  footerNote: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.lg,
    opacity: 0.8,
  },
  footerNoteText: {
    fontSize: 12,
    color: Colors.textMuted,
    textAlign: 'center',
  },
});

