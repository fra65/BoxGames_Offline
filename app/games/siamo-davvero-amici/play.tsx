import React, { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { getGameManifest } from '../../../src/registry/gamesRegistry';
import { useDeckHistory } from '../../../src/context/DeckHistoryContext';
import { SecretPassGame } from '../../../src/components/game/SecretPassGame';
import { Button } from '../../../src/components/common/Button';
import { Colors, Spacing } from '../../../src/theme/colors';

export default function SiamoDavveroAmiciPlayScreen() {
  const router = useRouter();
  const manifest = getGameManifest('siamo-davvero-amici');
  const { getGameCategoryPreferences } = useDeckHistory();

  const selectedCategories = useMemo(
    () => (manifest ? getGameCategoryPreferences(manifest.id) : []),
    [manifest, getGameCategoryPreferences]
  );

  if (!manifest) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Gioco non trovato.</Text>
        <Button title="Home" onPress={() => router.replace('/')} />
      </View>
    );
  }

  return (
    <SecretPassGame
      manifest={manifest}
      selectedCategories={selectedCategories}
      answerType="text"
    />
  );
}

const styles = StyleSheet.create({
  errorContainer: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  errorText: {
    color: Colors.danger,
    fontSize: 18,
    marginBottom: Spacing.md,
  },
});
