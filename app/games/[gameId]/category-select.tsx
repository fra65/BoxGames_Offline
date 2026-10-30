import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ALL_CATEGORIES, GameCategory, GameId } from '../../../src/types/game';
import { getGameManifest } from '../../../src/registry/gamesRegistry';
import { usePlayers } from '../../../src/context/PlayersContext';
import { useDeckHistory } from '../../../src/context/DeckHistoryContext';
import { Colors, BorderRadius, Spacing } from '../../../src/theme/colors';
import { Header } from '../../../src/components/common/Header';
import { Button } from '../../../src/components/common/Button';
import { ConfirmModal } from '../../../src/components/common/ConfirmModal';

export default function CategorySelectScreen() {
  const router = useRouter();
  const { gameId } = useLocalSearchParams<{ gameId: string }>();
  const manifest = getGameManifest(gameId as GameId);

  const { activePlayers } = usePlayers();
  const {
    getGameCategoryPreferences,
    setGameCategoryPreferences,
    resetGameDeck,
  } = useDeckHistory();

  // If selectedCategories is empty, it means 'All'
  const [selectedCategories, setSelectedCategories] = useState<GameCategory[]>([]);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  useEffect(() => {
    if (gameId) {
      const prefs = getGameCategoryPreferences(gameId);
      setSelectedCategories(prefs);
    }
  }, [gameId, getGameCategoryPreferences]);

  if (!manifest) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Gioco non trovato.</Text>
        <Button title="Torna alla Home" onPress={() => router.replace('/')} />
      </View>
    );
  }

  const isAllSelected = selectedCategories.length === 0 || selectedCategories.length === ALL_CATEGORIES.length;

  const handleToggleAll = () => {
    const newSelection: GameCategory[] = [];
    setSelectedCategories(newSelection);
    setGameCategoryPreferences(manifest.id, newSelection);
  };

  const handleToggleCategory = (catId: GameCategory) => {
    let updated: GameCategory[];

    if (isAllSelected) {
      updated = [catId];
    } else if (selectedCategories.includes(catId)) {
      updated = selectedCategories.filter((c) => c !== catId);
      if (updated.length === 0) {
        updated = [];
      }
    } else {
      updated = [...selectedCategories, catId];
      if (updated.length === ALL_CATEGORIES.length) {
        updated = [];
      }
    }

    setSelectedCategories(updated);
    setGameCategoryPreferences(manifest.id, updated);
  };

  const hasEnoughPlayers = activePlayers.length >= manifest.minPlayers;

  const handleStartGame = () => {
    if (!hasEnoughPlayers) {
      router.push('/players');
      return;
    }
    router.push(manifest.route as any);
  };

  const handleResetDeck = async () => {
    await resetGameDeck(manifest.id, selectedCategories);
    setShowResetConfirm(false);
    Alert.alert('Mazzo Rimescolato', 'Tutte le domande sono state rimescolate nel pool casuale.');
  };

  return (
    <View style={styles.container}>
      <Header
        title={manifest.title}
        subtitle="Configurazione Categorie"
        onBack={() => router.back()}
        accentColor={manifest.accentColor}
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Game Intro Banner */}
        <View style={[styles.introCard, { borderColor: manifest.borderColor }]}>
          <View style={styles.introHeader}>
            <View
              style={[
                styles.iconBox,
                { backgroundColor: manifest.glowColor, borderColor: manifest.accentColor },
              ]}
            >
              <Ionicons
                name={manifest.icon as keyof typeof Ionicons.glyphMap}
                size={28}
                color={manifest.accentColor}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.introTitle}>{manifest.title}</Text>
              <Text style={[styles.introTagline, { color: manifest.accentColor }]}>
                {manifest.tagline}
              </Text>
            </View>
          </View>
          <Text style={styles.introDesc}>{manifest.description}</Text>
        </View>

        {/* Player requirement check */}
        {!hasEnoughPlayers && (
          <TouchableOpacity
            style={styles.playerWarning}
            activeOpacity={0.8}
            onPress={() => router.push('/players')}
          >
            <Ionicons name="warning-outline" size={24} color={Colors.warning} />
            <View style={{ flex: 1 }}>
              <Text style={styles.warningTitle}>Giocatori insufficienti</Text>
              <Text style={styles.warningBody}>
                Servono almeno {manifest.minPlayers} giocatori attivi (ora: {activePlayers.length}). Clicca qui per gestire i partecipanti.
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={Colors.warning} />
          </TouchableOpacity>
        )}

        {/* Categories Section */}
        <View style={styles.categoriesHeader}>
          <Text style={styles.categoriesTitle}>Filtra per Categorie</Text>
          <Text style={styles.categoriesSubtitle}>
            Scegli quali argomenti includere nella partita.
          </Text>
        </View>

        {/* Tutto (All) Pill */}
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={handleToggleAll}
          style={[
            styles.categoryCard,
            isAllSelected && {
              borderColor: manifest.accentColor,
              backgroundColor: Colors.surfaceElevated,
            },
          ]}
        >
          <View style={styles.catLeft}>
            <View
              style={[
                styles.radioCircle,
                isAllSelected && {
                  borderColor: manifest.accentColor,
                  backgroundColor: manifest.accentColor,
                },
              ]}
            >
              {isAllSelected && <Ionicons name="checkmark" size={14} color="#0E1015" />}
            </View>
            <View>
              <Text style={[styles.catName, isAllSelected && { color: manifest.accentColor }]}>
                Tutto (Tutte le Categorie)
              </Text>
              <Text style={styles.catDesc}>Include l'intero repertorio senza esclusioni</Text>
            </View>
          </View>
        </TouchableOpacity>

        {/* Individual Categories */}
        {ALL_CATEGORIES.map((cat) => {
          const isSelected = isAllSelected || selectedCategories.includes(cat.id);
          return (
            <TouchableOpacity
              key={cat.id}
              activeOpacity={0.7}
              onPress={() => handleToggleCategory(cat.id)}
              style={[
                styles.categoryCard,
                isSelected &&
                  !isAllSelected && {
                    borderColor: manifest.accentColor,
                    backgroundColor: Colors.surfaceElevated,
                  },
              ]}
            >
              <View style={styles.catLeft}>
                <View
                  style={[
                    styles.radioCircle,
                    isSelected && {
                      borderColor: manifest.accentColor,
                      backgroundColor: manifest.accentColor,
                    },
                  ]}
                >
                  {isSelected && <Ionicons name="checkmark" size={14} color="#0E1015" />}
                </View>
                <View style={{ flex: 1 }}>
                  <Text
                    style={[
                      styles.catName,
                      isSelected && !isAllSelected && { color: manifest.accentColor },
                    ]}
                  >
                    {cat.label}
                  </Text>
                  <Text style={styles.catDesc}>{cat.description}</Text>
                </View>
              </View>
            </TouchableOpacity>
          );
        })}

        {/* Shuffle Deck Action */}
        <View style={styles.shuffleSection}>
          <Button
            title="Rimescola le domande"
            variant="outline"
            size="md"
            icon={<Ionicons name="shuffle-outline" size={18} color={manifest.accentColor} />}
            accentColor={manifest.accentColor}
            onPress={() => setShowResetConfirm(true)}
            style={styles.shuffleBtn}
          />
        </View>
      </ScrollView>

      {/* Footer Start Button */}
      <View style={styles.footer}>
        <Button
          title={hasEnoughPlayers ? 'INIZIA LA PARTITA' : 'AGGIUNGI GIOCATORI'}
          variant="primary"
          size="xl"
          accentColor={hasEnoughPlayers ? manifest.accentColor : Colors.warning}
          onPress={handleStartGame}
          style={styles.startBtn}
        />
      </View>

      {/* Reset Confirmation Dialog */}
      <ConfirmModal
        visible={showResetConfirm}
        title="Rimescolare il mazzo?"
        message="Vuoi rimescolare tutte le domande? Verranno riproposte in un ordine casuale completamente nuovo."
        confirmLabel="Rimescola"
        cancelLabel="Annulla"
        onConfirm={handleResetDeck}
        onCancel={() => setShowResetConfirm(false)}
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
    paddingBottom: 110,
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.background,
    padding: Spacing.xl,
  },
  errorText: {
    fontSize: 18,
    color: Colors.danger,
    marginBottom: Spacing.md,
  },
  introCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    borderWidth: 1.5,
    marginBottom: Spacing.lg,
  },
  introHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.sm,
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  introTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.text,
  },
  introTagline: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  introDesc: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  playerWarning: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: 'rgba(245, 158, 11, 0.1)',
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.4)',
    marginBottom: Spacing.lg,
  },
  warningTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.warning,
  },
  warningBody: {
    fontSize: 12,
    color: Colors.textSecondary,
    lineHeight: 18,
    marginTop: 2,
  },
  categoriesHeader: {
    marginBottom: Spacing.md,
    marginTop: Spacing.xs,
  },
  categoriesTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.text,
  },
  categoriesSubtitle: {
    fontSize: 13,
    color: Colors.textMuted,
    marginTop: 2,
  },
  categoryCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  catLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  radioCircle: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: Colors.borderLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catName: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.text,
  },
  catDesc: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  shuffleSection: {
    marginTop: Spacing.lg,
    marginBottom: Spacing.md,
    alignItems: 'center',
  },
  shuffleBtn: {
    width: '100%',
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
  startBtn: {
    width: '100%',
  },
});
