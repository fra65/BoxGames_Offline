import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { usePlayers } from '../src/context/PlayersContext';
import { Player } from '../src/types/player';
import { Colors, BorderRadius, Spacing } from '../src/theme/colors';
import { Header } from '../src/components/common/Header';
import { Button } from '../src/components/common/Button';
import { Badge } from '../src/components/common/Badge';
import { ConfirmModal } from '../src/components/common/ConfirmModal';

export default function PlayersScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const {
    players,
    activePlayers,
    addPlayer,
    updatePlayer,
    deletePlayer,
    togglePlayerActive,
    setAllPlayersActive,
    resetSelectionHistory,
  } = usePlayers();

  const [newName, setNewName] = useState('');
  const [editingPlayer, setEditingPlayer] = useState<Player | null>(null);
  const [editNameText, setEditNameText] = useState('');
  const [playerToDelete, setPlayerToDelete] = useState<Player | null>(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const handleAddPlayer = () => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    const ok = addPlayer(trimmed);
    if (!ok) {
      Alert.alert('Nome già presente', 'Esiste già un partecipante con questo nome. Usa un soprannome!');
      return;
    }
    setNewName('');
  };

  const handleStartEdit = (player: Player) => {
    setEditingPlayer(player);
    setEditNameText(player.name);
  };

  const handleSaveEdit = () => {
    if (!editingPlayer) return;
    const trimmed = editNameText.trim();
    if (!trimmed) return;
    const ok = updatePlayer(editingPlayer.id, trimmed);
    if (!ok) {
      Alert.alert('Nome già presente', 'Esiste già un altro partecipante con questo nome.');
      return;
    }
    setEditingPlayer(null);
    setEditNameText('');
  };

  const handleResetHistory = async () => {
    await resetSelectionHistory();
    setShowResetConfirm(false);
  };

  const renderPlayerItem = ({ item }: { item: Player }) => {
    const isEditing = editingPlayer?.id === item.id;

    if (isEditing) {
      return (
        <View style={styles.editRow}>
          <TextInput
            style={styles.editInput}
            value={editNameText}
            onChangeText={setEditNameText}
            autoFocus
            maxLength={25}
            onSubmitEditing={handleSaveEdit}
          />
          <TouchableOpacity
            style={[styles.smallIconBtn, { backgroundColor: Colors.success }]}
            onPress={handleSaveEdit}
          >
            <Ionicons name="checkmark" size={18} color="#000" />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.smallIconBtn, { backgroundColor: Colors.surfaceHighlight }]}
            onPress={() => setEditingPlayer(null)}
          >
            <Ionicons name="close" size={18} color={Colors.textSecondary} />
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <View style={[styles.playerCard, !item.active && styles.playerCardInactive]}>
        <TouchableOpacity
          activeOpacity={0.7}
          style={styles.playerInfo}
          onPress={() => togglePlayerActive(item.id)}
        >
          <View
            style={[
              styles.checkbox,
              item.active && { backgroundColor: Colors.primary, borderColor: Colors.primary },
            ]}
          >
            {item.active && <Ionicons name="checkmark" size={16} color="#0E1015" />}
          </View>

          <Text style={[styles.playerName, !item.active && styles.playerNameInactive]}>
            {item.name}
          </Text>
        </TouchableOpacity>

        <View style={styles.playerActions}>
          <TouchableOpacity
            style={styles.actionIcon}
            onPress={() => handleStartEdit(item)}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons name="pencil-outline" size={18} color={Colors.textSecondary} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionIcon}
            onPress={() => setPlayerToDelete(item)}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons name="trash-outline" size={18} color={Colors.danger} />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { paddingTop: Math.max(insets.top, 16) }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Header
        title="Gestione Giocatori"
        subtitle={`${activePlayers.length} attivi su ${players.length}`}
        onBack={() => router.back()}
      />

      {/* Quick bar / instructions */}
      <View style={styles.quickBar}>
        <Text style={styles.quickBarHelp}>
          Tocca un nome per attivarlo o disattivarlo per la partita in corso.
        </Text>
        <View style={styles.bulkActions}>
          <TouchableOpacity
            onPress={() => setAllPlayersActive(true)}
            style={styles.bulkBtn}
          >
            <Text style={styles.bulkBtnText}>Attiva tutti</Text>
          </TouchableOpacity>
          <Text style={styles.bulkSep}>•</Text>
          <TouchableOpacity
            onPress={() => setAllPlayersActive(false)}
            style={styles.bulkBtn}
          >
            <Text style={styles.bulkBtnText}>Disattiva tutti</Text>
          </TouchableOpacity>
          <Text style={styles.bulkSep}>•</Text>
          <TouchableOpacity
            onPress={() => setShowResetConfirm(true)}
            style={styles.bulkBtn}
          >
            <Text style={[styles.bulkBtnText, { color: Colors.warning }]}>Resetta turni</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Players List */}
      <FlatList
        data={players}
        keyExtractor={(item: Player) => item.id}
        renderItem={renderPlayerItem}
        contentContainerStyle={[styles.listContent, { paddingBottom: insets.bottom + 90 }]}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="people-outline" size={48} color={Colors.textMuted} />
            <Text style={styles.emptyTitle}>Nessun partecipante registrato</Text>
            <Text style={styles.emptySubtitle}>
              Aggiungi i nomi dei tuoi amici usando il campo qui sotto per iniziare a giocare.
            </Text>
          </View>
        }
      />

      {/* Add Player Input bar */}
      <View style={[styles.inputBar, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <TextInput
          style={styles.input}
          placeholder="Nome o soprannome (es. Lollo)..."
          placeholderTextColor={Colors.textMuted}
          value={newName}
          onChangeText={setNewName}
          maxLength={25}
          onSubmitEditing={handleAddPlayer}
        />
        <Button
          title="AGGIUNGI"
          variant="primary"
          size="md"
          disabled={!newName.trim()}
          onPress={handleAddPlayer}
          style={styles.addBtn}
        />
      </View>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        visible={playerToDelete !== null}
        title="Eliminare partecipante?"
        message={`Sei sicuro di voler rimuovere "${playerToDelete?.name}" dal gruppo? Lo storico delle sue selezioni andrà perso.`}
        confirmLabel="Elimina"
        cancelLabel="Annulla"
        isDestructive
        onConfirm={() => {
          if (playerToDelete) {
            deletePlayer(playerToDelete.id);
            setPlayerToDelete(null);
          }
        }}
        onCancel={() => setPlayerToDelete(null)}
      />

      {/* Reset History Confirmation Modal */}
      <ConfirmModal
        visible={showResetConfirm}
        title="Azzera storico estrazioni?"
        message="Questo reimposta a zero i conteggi delle estrazioni ponderate per tutti i giocatori. Utile se avete iniziato una nuova serata con lo stesso gruppo."
        confirmLabel="Azzera turni"
        cancelLabel="Annulla"
        onConfirm={handleResetHistory}
        onCancel={() => setShowResetConfirm(false)}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  quickBar: {
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  quickBarHelp: {
    fontSize: 12,
    color: Colors.textMuted,
    marginBottom: Spacing.xs,
  },
  bulkActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  bulkBtn: {
    paddingVertical: 2,
  },
  bulkBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.primary,
  },
  bulkSep: {
    color: Colors.textMuted,
    fontSize: 12,
  },
  listContent: {
    padding: Spacing.xl,
  },
  playerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  playerCardInactive: {
    opacity: 0.5,
    backgroundColor: Colors.surfaceElevated,
  },
  playerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    flex: 1,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: Colors.borderLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playerName: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
  },
  playerNameInactive: {
    color: Colors.textMuted,
    textDecorationLine: 'line-through',
  },
  playerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  actionIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.surfaceHighlight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.surfaceElevated,
    borderRadius: BorderRadius.lg,
    padding: Spacing.sm,
    marginBottom: Spacing.sm,
    borderWidth: 1.5,
    borderColor: Colors.primary,
  },
  editInput: {
    flex: 1,
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    fontSize: 15,
    color: Colors.text,
  },
  smallIconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.hero,
    gap: Spacing.sm,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.text,
    marginTop: Spacing.md,
  },
  emptySubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    maxWidth: 280,
    lineHeight: 20,
  },
  inputBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    backgroundColor: Colors.surfaceElevated,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    gap: Spacing.md,
  },
  input: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    fontSize: 15,
    color: Colors.text,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  addBtn: {
    paddingHorizontal: Spacing.lg,
  },
});
