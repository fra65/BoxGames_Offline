import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
  Switch,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { THEME } from '../theme';
import { Category, CustomCategory, GameMode, GameSettings } from '../types';
import { GameEngine } from '../engine/gameEngine';

interface SetupScreenProps {
  mode: GameMode;
  settings: GameSettings;
  categories: Category[];
  customCategories: CustomCategory[];
  boxGamesPlayers?: string[];
  onSaveSettings: (settings: GameSettings) => void;
  onStartGame: (settings: GameSettings) => void;
  onBack: () => void;
}

export const SetupScreen: React.FC<SetupScreenProps> = ({
  mode,
  settings,
  categories,
  customCategories,
  boxGamesPlayers,
  onSaveSettings,
  onStartGame,
  onBack,
}) => {
  const [players, setPlayers] = useState<string[]>(settings.players);
  const [newPlayerName, setNewPlayerName] = useState('');
  const [impostorCount, setImpostorCount] = useState<number>(settings.impostorCount);

  // Categorie disponibili filtrate per modalità (sbandati non contiene domande)
  const availableDefaultCategories =
    mode === 'question' ? categories.filter((c) => c.id !== 'sbandati') : categories;
  const availableCustomCategories =
    mode === 'question'
      ? customCategories.filter((c) => !c.questions || c.questions.length > 0)
      : customCategories.filter((c) => !c.words || c.words.length > 0);
  const allAvailableCategories = [...availableDefaultCategories, ...availableCustomCategories];

  // Categorie selezionate per modalità
  const rawInitialIds =
    mode === 'classic' ? settings.classicCategories : settings.questionCategories;
  const sanitizedInitialIds =
    mode === 'question' ? rawInitialIds.filter((id) => id !== 'sbandati') : rawInitialIds;

  const [selectedCategoryIds, setSelectedCategoryIds] = useState<string[]>(
    sanitizedInitialIds.length > 0
      ? sanitizedInitialIds
      : [allAvailableCategories[0]?.id || 'everyday']
  );

  // Indizio ON/OFF per classico
  const [hintEnabled, setHintEnabled] = useState<boolean>(settings.classicHintEnabled);

  // Calcola massimo impostori in base al numero attuale di giocatori (garantisce >= 2 normali)
  const maxImpostors = GameEngine.getMaxImpostors(players.length);
  const effectiveImpostors = Math.min(impostorCount, maxImpostors);

  const handleAddPlayer = () => {
    const trimmed = newPlayerName.trim();
    if (!trimmed) {
      Alert.alert('Nome non valido', 'Inserisci il nome del giocatore.');
      return;
    }
    if (players.some((p) => p.toLowerCase() === trimmed.toLowerCase())) {
      Alert.alert('Nome duplicato', 'Un giocatore con questo nome è già presente.');
      return;
    }
    if (players.length >= 15) {
      Alert.alert('Limite raggiunto', 'Il numero massimo consentito è di 15 giocatori.');
      return;
    }

    const updated = [...players, trimmed];
    setPlayers(updated);
    setNewPlayerName('');
    persistSettings(updated, effectiveImpostors, selectedCategoryIds, hintEnabled);
  };

  const handleRemovePlayer = (index: number) => {
    if (players.length <= 3) {
      Alert.alert('Minimo giocatori', 'Sono necessari almeno 3 giocatori per giocare.');
      return;
    }
    const updated = players.filter((_, i) => i !== index);
    setPlayers(updated);
    const newMax = GameEngine.getMaxImpostors(updated.length);
    const newImpostors = Math.min(effectiveImpostors, newMax);
    setImpostorCount(newImpostors);
    persistSettings(updated, newImpostors, selectedCategoryIds, hintEnabled);
  };

  const handleImportBoxGamesPlayers = () => {
    if (!boxGamesPlayers || boxGamesPlayers.length < 3) return;
    const cleanBoxPlayers = Array.from(new Set(boxGamesPlayers.map((p) => p.trim()))).filter(
      (p) => p.length > 0
    ).slice(0, 15);

    if (cleanBoxPlayers.length < 3) {
      Alert.alert('Giocatori insufficienti', 'BoxGames ha meno di 3 giocatori attivi.');
      return;
    }

    setPlayers(cleanBoxPlayers);
    const newMax = GameEngine.getMaxImpostors(cleanBoxPlayers.length);
    const newImpostors = Math.min(effectiveImpostors, newMax);
    setImpostorCount(newImpostors);
    persistSettings(cleanBoxPlayers, newImpostors, selectedCategoryIds, hintEnabled);
    Alert.alert('Sincronizzati', `${cleanBoxPlayers.length} giocatori importati da BoxGames.`);
  };

  const persistSettings = (
    updatedPlayers: string[],
    impostors: number,
    catIds: string[],
    hint: boolean
  ) => {
    const updated: GameSettings = {
      ...settings,
      players: updatedPlayers,
      impostorCount: impostors,
      classicHintEnabled: hint,
      classicCategories: mode === 'classic' ? catIds : settings.classicCategories,
      questionCategories: mode === 'question' ? catIds : settings.questionCategories,
    };
    onSaveSettings(updated);
  };

  const toggleCategory = (id: string) => {
    let next: string[];
    if (selectedCategoryIds.includes(id)) {
      if (selectedCategoryIds.length <= 1) {
        Alert.alert('Attenzione', 'Devi mantenere almeno una categoria selezionata.');
        return;
      }
      next = selectedCategoryIds.filter((c) => c !== id);
    } else {
      next = [...selectedCategoryIds, id];
    }
    setSelectedCategoryIds(next);
    persistSettings(players, effectiveImpostors, next, hintEnabled);
  };

  const handleSelectAllCategories = () => {
    const allIds = allAvailableCategories.map((c) => c.id);
    setSelectedCategoryIds(allIds);
    persistSettings(players, effectiveImpostors, allIds, hintEnabled);
  };

  const handleDeselectAllCategories = () => {
    const defaultOne = [allAvailableCategories[0]?.id || 'everyday'];
    setSelectedCategoryIds(defaultOne);
    persistSettings(players, effectiveImpostors, defaultOne, hintEnabled);
  };

  const handleProceed = () => {
    const validation = GameEngine.validatePlayers(players);
    if (!validation.isValid) {
      Alert.alert('Configurazione incompleta', validation.error);
      return;
    }
    if (selectedCategoryIds.length === 0) {
      Alert.alert('Nessuna categoria', 'Seleziona almeno una categoria per giocare.');
      return;
    }

    const currentSettings: GameSettings = {
      players: validation.cleanPlayers,
      impostorCount: effectiveImpostors,
      classicCategories: mode === 'classic' ? selectedCategoryIds : settings.classicCategories,
      questionCategories: mode === 'question' ? selectedCategoryIds : settings.questionCategories,
      classicHintEnabled: hintEnabled,
    };
    onSaveSettings(currentSettings);
    onStartGame(currentSettings);
  };

  const canShowImport =
    boxGamesPlayers &&
    boxGamesPlayers.length >= 3 &&
    (boxGamesPlayers.length !== players.length ||
      boxGamesPlayers.some((p, i) => p !== players[i]));

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={onBack}>
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {mode === 'classic' ? 'IMPOSTORE CLASSICO' : 'IMPOSTORE A DOMANDA'}
        </Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Sezione Giocatori */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleRow}>
              <Ionicons name="people" size={20} color={THEME.colors.primaryLight} />
              <Text style={styles.sectionTitle}>GIOCATORI ({players.length}/15)</Text>
            </View>
            <Text style={styles.sectionSubtitle}>Minimo 3 giocatori richiesti</Text>
          </View>

          {canShowImport && (
            <TouchableOpacity
              style={styles.importBoxBtn}
              onPress={handleImportBoxGamesPlayers}
              activeOpacity={0.8}
            >
              <Ionicons name="sync" size={16} color={THEME.colors.accentCyan} />
              <Text style={styles.importBoxText}>
                Usa partecipanti attivi di BoxGames ({boxGamesPlayers.length})
              </Text>
            </TouchableOpacity>
          )}

          {/* Form aggiungi giocatore */}
          <View style={styles.inputRow}>
            <TextInput
              style={styles.textInput}
              placeholder="Nome giocatore..."
              placeholderTextColor={THEME.colors.textMuted}
              value={newPlayerName}
              onChangeText={setNewPlayerName}
              onSubmitEditing={handleAddPlayer}
              returnKeyType="done"
              maxLength={20}
            />
            <TouchableOpacity style={styles.addButton} activeOpacity={0.8} onPress={handleAddPlayer}>
              <Ionicons name="add" size={24} color="#FFF" />
            </TouchableOpacity>
          </View>

          {/* Tag lista giocatori */}
          <View style={styles.playersList}>
            {players.map((p, index) => (
              <View key={`${p}_${index}`} style={styles.playerChip}>
                <Text style={styles.playerChipText}>{p}</Text>
                <TouchableOpacity
                  style={styles.playerRemoveBtn}
                  onPress={() => handleRemovePlayer(index)}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Ionicons name="close" size={16} color={THEME.colors.textMuted} />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        </View>

        {/* Sezione Impostori */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleRow}>
              <MaterialCommunityIcons name="incognito" size={20} color={THEME.colors.danger} />
              <Text style={styles.sectionTitle}>NUMERO IMPOSTORI</Text>
            </View>
            <Text style={styles.sectionSubtitle}>Garantisce almeno 2 giocatori normali</Text>
          </View>

          <View style={styles.impostorSelector}>
            {[1, 2, 3].map((count) => {
              const isAllowed = count <= maxImpostors;
              const isSelected = effectiveImpostors === count;

              return (
                <TouchableOpacity
                  key={`imp_${count}`}
                  style={[
                    styles.impostorButton,
                    isSelected && styles.impostorButtonSelected,
                    !isAllowed && styles.impostorButtonDisabled,
                  ]}
                  disabled={!isAllowed}
                  onPress={() => {
                    setImpostorCount(count);
                    persistSettings(players, count, selectedCategoryIds, hintEnabled);
                  }}
                >
                  <Text
                    style={[
                      styles.impostorButtonText,
                      isSelected && styles.impostorButtonTextSelected,
                      !isAllowed && styles.impostorButtonTextDisabled,
                    ]}
                  >
                    {count} {count === 1 ? 'Impostore' : 'Impostori'}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Impostazioni specifiche Modalità Classica (Indizio ON/OFF) */}
        {mode === 'classic' && (
          <View style={styles.sectionCard}>
            <View style={styles.toggleRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.toggleTitle}>Indizio per impostori</Text>
                <Text style={styles.toggleSubtitle}>
                  Se attivo, gli impostori ricevono un indizio coerente per aiutarli a bluffare.
                </Text>
              </View>
              <Switch
                value={hintEnabled}
                onValueChange={(val) => {
                  setHintEnabled(val);
                  persistSettings(players, effectiveImpostors, selectedCategoryIds, val);
                }}
                trackColor={{ false: THEME.colors.surfaceElevated, true: THEME.colors.primary }}
                thumbColor={hintEnabled ? THEME.colors.primaryLight : '#CBD5E1'}
              />
            </View>
          </View>
        )}

        {/* Sezione Categorie */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleRow}>
              <Ionicons name="grid-outline" size={20} color={THEME.colors.accentCyan} />
              <Text style={styles.sectionTitle}>CATEGORIE ({selectedCategoryIds.length})</Text>
            </View>
            <View style={styles.categoryActions}>
              <TouchableOpacity onPress={handleSelectAllCategories}>
                <Text style={styles.actionText}>Tutte</Text>
              </TouchableOpacity>
              <Text style={{ color: THEME.colors.textMuted }}>•</Text>
              <TouchableOpacity onPress={handleDeselectAllCategories}>
                <Text style={styles.actionText}>Minima</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.categoriesGrid}>
            {allAvailableCategories.map((c) => {
              const isSelected = selectedCategoryIds.includes(c.id);

              return (
                <TouchableOpacity
                  key={c.id}
                  style={[
                    styles.categoryCard,
                    isSelected && styles.categoryCardSelected,
                    c.isCustom && styles.customCategoryBorder,
                  ]}
                  activeOpacity={0.7}
                  onPress={() => toggleCategory(c.id)}
                >
                  <Text style={styles.categoryEmoji}>{c.emoji}</Text>
                  <View style={{ flex: 1, marginLeft: 10 }}>
                    <Text style={[styles.categoryName, isSelected && styles.categoryNameSelected]}>
                      {c.name}
                    </Text>
                    {c.isCustom && <Text style={styles.customBadge}>Personalizzata</Text>}
                  </View>
                  <Ionicons
                    name={isSelected ? 'checkbox' : 'square-outline'}
                    size={22}
                    color={isSelected ? THEME.colors.accentCyan : THEME.colors.textMuted}
                  />
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </ScrollView>

      {/* Footer CTA */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.startBtn} activeOpacity={0.85} onPress={handleProceed}>
          <Text style={styles.startBtnText}>INIZIA PARTITA</Text>
          <Ionicons name="arrow-forward" size={20} color="#FFF" style={{ marginLeft: 8 }} />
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
  backButton: {
    width: 40,
    height: 40,
    borderRadius: THEME.radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 1,
  },
  scrollContent: {
    padding: THEME.spacing.md,
    paddingBottom: 100,
  },
  sectionCard: {
    backgroundColor: THEME.colors.surface,
    borderRadius: THEME.radii.lg,
    padding: THEME.spacing.md,
    marginBottom: THEME.spacing.md,
    borderWidth: 1,
    borderColor: THEME.colors.surfaceBorder,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: THEME.spacing.sm,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 1,
  },
  sectionSubtitle: {
    color: THEME.colors.textMuted,
    fontSize: 12,
  },
  importBoxBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(6, 182, 212, 0.1)',
    borderColor: THEME.colors.accentCyan,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: THEME.radii.md,
    marginBottom: THEME.spacing.sm,
  },
  importBoxText: {
    color: THEME.colors.accentCyan,
    fontSize: 12,
    fontWeight: '700',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: THEME.spacing.sm,
  },
  textInput: {
    flex: 1,
    backgroundColor: THEME.colors.surfaceElevated,
    borderRadius: THEME.radii.md,
    borderWidth: 1,
    borderColor: THEME.colors.surfaceBorder,
    color: '#FFF',
    paddingHorizontal: THEME.spacing.md,
    paddingVertical: 10,
    fontSize: 15,
  },
  addButton: {
    backgroundColor: THEME.colors.primary,
    width: 44,
    height: 44,
    borderRadius: THEME.radii.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  playersList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: THEME.spacing.xs,
  },
  playerChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.colors.surfaceElevated,
    borderRadius: THEME.radii.full,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: THEME.colors.surfaceBorder,
  },
  playerChipText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
  },
  playerRemoveBtn: {
    marginLeft: 6,
  },
  impostorSelector: {
    flexDirection: 'row',
    gap: 8,
    marginTop: THEME.spacing.sm,
  },
  impostorButton: {
    flex: 1,
    backgroundColor: THEME.colors.surfaceElevated,
    paddingVertical: 12,
    borderRadius: THEME.radii.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: THEME.colors.surfaceBorder,
  },
  impostorButtonSelected: {
    backgroundColor: '#3B1D28',
    borderColor: THEME.colors.danger,
  },
  impostorButtonDisabled: {
    opacity: 0.35,
  },
  impostorButtonText: {
    color: THEME.colors.textSecondary,
    fontSize: 13,
    fontWeight: '700',
  },
  impostorButtonTextSelected: {
    color: THEME.colors.dangerLight,
  },
  impostorButtonTextDisabled: {
    color: THEME.colors.textMuted,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  toggleTitle: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: '700',
  },
  toggleSubtitle: {
    color: THEME.colors.textSecondary,
    fontSize: 12,
    marginTop: 2,
    paddingRight: 10,
    lineHeight: 16,
  },
  categoryActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  actionText: {
    color: THEME.colors.accentCyan,
    fontSize: 12,
    fontWeight: '700',
  },
  categoriesGrid: {
    gap: 8,
    marginTop: THEME.spacing.sm,
  },
  categoryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.colors.surfaceElevated,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: THEME.radii.md,
    borderWidth: 1,
    borderColor: THEME.colors.surfaceBorder,
  },
  categoryCardSelected: {
    borderColor: THEME.colors.accentCyan,
    backgroundColor: '#0F2634',
  },
  customCategoryBorder: {
    borderLeftWidth: 3,
    borderLeftColor: THEME.colors.accent,
  },
  categoryEmoji: {
    fontSize: 22,
  },
  categoryName: {
    color: THEME.colors.textSecondary,
    fontSize: 14,
    fontWeight: '600',
  },
  categoryNameSelected: {
    color: '#FFF',
    fontWeight: '700',
  },
  customBadge: {
    color: THEME.colors.accent,
    fontSize: 10,
    fontWeight: '700',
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
  },
  startBtn: {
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
  startBtnText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 1,
  },
});

