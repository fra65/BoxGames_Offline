import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { GameManifest } from '../../types/game';
import { Colors, BorderRadius, Spacing } from '../../theme/colors';
import { Badge } from '../common/Badge';

interface GameCardProps {
  manifest: GameManifest;
  onPress: () => void;
  playerCount?: number;
}

export const GameCard: React.FC<GameCardProps> = ({ manifest, onPress, playerCount = 0 }) => {
  const isAvailable = manifest.status === 'available';
  const hasEnoughPlayers = playerCount >= manifest.minPlayers;

  return (
    <TouchableOpacity
      activeOpacity={isAvailable ? 0.8 : 1}
      onPress={isAvailable ? onPress : undefined}
      style={[
        styles.card,
        {
          borderColor: isAvailable ? manifest.borderColor : Colors.border,
          shadowColor: isAvailable ? manifest.glowColor : 'transparent',
        },
        !isAvailable && styles.cardDisabled,
      ]}
    >
      <View style={styles.topRow}>
        <View
          style={[
            styles.iconWrapper,
            {
              backgroundColor: isAvailable ? manifest.glowColor : Colors.surfaceHighlight,
              borderColor: isAvailable ? manifest.accentColor : Colors.border,
            },
          ]}
        >
          <Ionicons
            name={manifest.icon as keyof typeof Ionicons.glyphMap}
            size={28}
            color={isAvailable ? manifest.accentColor : Colors.textMuted}
          />
        </View>

        <View style={styles.badges}>
          {isAvailable ? (
            <>
              <Badge
                label={`${manifest.minPlayers}+ giocatori`}
                size="sm"
                color={hasEnoughPlayers ? Colors.textSecondary : Colors.warning}
                backgroundColor={Colors.surfaceHighlight}
              />
              <Badge
                label="Pronto"
                size="sm"
                color={Colors.success}
                backgroundColor="rgba(16, 185, 129, 0.15)"
              />
            </>
          ) : (
            <Badge
              label="In arrivo"
              size="sm"
              color={Colors.textMuted}
              backgroundColor={Colors.surfaceHighlight}
            />
          )}
        </View>
      </View>

      <Text style={[styles.title, !isAvailable && styles.textDisabled]}>
        {manifest.title}
      </Text>

      <Text style={[styles.tagline, { color: isAvailable ? manifest.accentColor : Colors.textMuted }]}>
        {manifest.tagline}
      </Text>

      <Text style={styles.description} numberOfLines={3}>
        {manifest.description}
      </Text>

      <View style={styles.footer}>
        {isAvailable ? (
          <View style={styles.playAction}>
            <Text style={[styles.playText, { color: manifest.accentColor }]}>
              Configura e gioca
            </Text>
            <Ionicons name="arrow-forward" size={16} color={manifest.accentColor} />
          </View>
        ) : (
          <Text style={styles.comingSoonText}>Modulo in fase di integrazione</Text>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    marginBottom: Spacing.lg,
    borderWidth: 1.5,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 3,
  },
  cardDisabled: {
    opacity: 0.6,
    borderStyle: 'dashed',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  iconWrapper: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  badges: {
    flexDirection: 'row',
    gap: Spacing.xs,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.text,
    letterSpacing: -0.4,
    marginBottom: 4,
  },
  tagline: {
    fontSize: 13,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: Spacing.sm,
  },
  description: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 20,
    marginBottom: Spacing.md,
  },
  textDisabled: {
    color: Colors.textSecondary,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: Spacing.md,
  },
  playAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  playText: {
    fontWeight: '700',
    fontSize: 14,
  },
  comingSoonText: {
    fontSize: 12,
    color: Colors.textMuted,
    fontStyle: 'italic',
  },
});

