import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, BorderRadius, Spacing } from '../../theme/colors';
import { Button } from '../common/Button';

interface DeckExhaustedViewProps {
  onRestart: () => void;
  onExit: () => void;
  accentColor?: string;
  gameTitle: string;
}

export const DeckExhaustedView: React.FC<DeckExhaustedViewProps> = ({
  onRestart,
  onExit,
  accentColor = Colors.primary,
  gameTitle,
}) => {
  return (
    <View style={styles.container}>
      <View style={[styles.iconCircle, { borderColor: accentColor, backgroundColor: Colors.surfaceElevated }]}>
        <Ionicons name="sparkles-outline" size={48} color={accentColor} />
      </View>

      <Text style={styles.title}>Mazzo Esaurito!</Text>
      <Text style={styles.subtitle}>
        Avete consumato tutte le domande disponibili in queste categorie per <Text style={{ color: accentColor, fontWeight: '700' }}>{gameTitle}</Text>.
      </Text>

      <View style={styles.box}>
        <Text style={styles.boxText}>
          Non è rimasta neanche una domanda inedita. Potete rimescolare il mazzo per rigiocarle da capo, oppure tornare alla home e cambiare categorie o gioco.
        </Text>
      </View>

      <View style={styles.actions}>
        <Button
          title="RIMESCOLA E RICOMINCIA"
          variant="primary"
          size="lg"
          accentColor={accentColor}
          onPress={onRestart}
          style={styles.btn}
        />
        <Button
          title="TORNA AL MENU"
          variant="outline"
          size="md"
          onPress={onExit}
          style={styles.btn}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  iconCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    marginBottom: Spacing.xl,
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    color: Colors.text,
    textAlign: 'center',
    marginBottom: Spacing.sm,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Spacing.xl,
    lineHeight: 22,
    maxWidth: 340,
  },
  box: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.xxl,
    maxWidth: 340,
  },
  boxText: {
    fontSize: 14,
    color: Colors.textMuted,
    lineHeight: 20,
    textAlign: 'center',
  },
  actions: {
    width: '100%',
    maxWidth: 340,
    gap: Spacing.md,
  },
  btn: {
    width: '100%',
  },
});

