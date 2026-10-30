import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, StatusBar } from 'react-native';
import { MaterialCommunityIcons, Ionicons, FontAwesome5 } from '@expo/vector-icons';
import { THEME } from '../theme';
import { GameMode } from '../types';

interface HomeScreenProps {
  onSelectMode: (mode: GameMode) => void;
  onOpenCustomCategories: () => void;
  onOpenSettings: () => void;
  onBackToBoxGames?: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onSelectMode,
  onOpenCustomCategories,
  onOpenSettings,
  onBackToBoxGames,
}) => {
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Header con pulsanti impostazioni e categorie custom */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          {onBackToBoxGames && (
            <TouchableOpacity
              style={styles.backButton}
              onPress={onBackToBoxGames}
              accessibilityLabel="Torna alla Home di Box Games"
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="arrow-back" size={22} color={THEME.colors.textSecondary} />
            </TouchableOpacity>
          )}
          <View style={styles.headerLogoContainer}>
            <MaterialCommunityIcons name="incognito" size={28} color={THEME.colors.primaryLight} />
            <Text style={styles.headerBrand}>IMPOSTORE</Text>
          </View>
        </View>

        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.iconButton}
            onPress={onOpenCustomCategories}
            accessibilityLabel="Categorie personalizzate"
          >
            <Ionicons name="folder-open-outline" size={22} color={THEME.colors.textSecondary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.iconButton}
            onPress={onOpenSettings}
            accessibilityLabel="Impostazioni"
          >
            <Ionicons name="settings-outline" size={22} color={THEME.colors.textSecondary} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Hero Banner */}
        <View style={styles.heroSection}>
          <View style={styles.heroBadge}>
            <Text style={styles.heroBadgeText}>PARTY GAME OFFLINE</Text>
          </View>
          <Text style={styles.heroTitle}>Chi sta bluffando?</Text>
          <Text style={styles.heroSubtitle}>
            Passa lo smartphone tra amici, scopri i ruoli segreti e smaschera gli infiltrati nella discussione dal vivo!
          </Text>
        </View>

        {/* Modalità Cards */}
        <View style={styles.modesContainer}>
          {/* Modalità A - IMPOSTORE CLASSICO */}
          <TouchableOpacity
            style={[styles.modeCard, styles.modeCardClassic]}
            activeOpacity={0.85}
            onPress={() => onSelectMode('classic')}
          >
            <View style={styles.modeCardHeader}>
              <View style={[styles.modeIconWrapper, { backgroundColor: '#312E81' }]}>
                <FontAwesome5 name="user-secret" size={26} color={THEME.colors.primaryLight} />
              </View>
              <View style={styles.tagPill}>
                <Text style={styles.tagPillText}>MODALITÀ A</Text>
              </View>
            </View>

            <Text style={styles.modeTitle}>IMPOSTORE CLASSICO</Text>
            <Text style={styles.modeDescription}>
              Tutti i partecipanti ricevono la stessa parola segreta. Gli impostori non la conoscono e ricevono (se attivo) un indizio. Parlate dal vivo e scovate chi mente!
            </Text>

            <View style={styles.modeCardFooter}>
              <View style={styles.infoBadge}>
                <Ionicons name="people-outline" size={14} color={THEME.colors.primaryLight} />
                <Text style={styles.infoBadgeText}>3-15 Giocatori</Text>
              </View>
              <View style={styles.playNowWrapper}>
                <Text style={styles.playNowText}>GIOCA</Text>
                <Ionicons name="chevron-forward" size={16} color={THEME.colors.primaryLight} />
              </View>
            </View>
          </TouchableOpacity>

          {/* Modalità B - IMPOSTORE A DOMANDA */}
          <TouchableOpacity
            style={[styles.modeCard, styles.modeCardQuestion]}
            activeOpacity={0.85}
            onPress={() => onSelectMode('question')}
          >
            <View style={styles.modeCardHeader}>
              <View style={[styles.modeIconWrapper, { backgroundColor: '#831843' }]}>
                <MaterialCommunityIcons name="chat-question" size={28} color="#F472B6" />
              </View>
              <View style={[styles.tagPill, { backgroundColor: '#701A75' }]}>
                <Text style={[styles.tagPillText, { color: '#F472B6' }]}>MODALITÀ B</Text>
              </View>
            </View>

            <Text style={styles.modeTitle}>IMPOSTORE A DOMANDA</Text>
            <Text style={styles.modeDescription}>
              Tutti ricevono una domanda numerica. Gli impostori ne ricevono una differente ma con la stessa unità. Rivelata la domanda originale, gli impostori devono giustificare il loro numero!
            </Text>

            <View style={styles.modeCardFooter}>
              <View style={styles.infoBadge}>
                <Ionicons name="people-outline" size={14} color="#F472B6" />
                <Text style={[styles.infoBadgeText, { color: '#F472B6' }]}>Numerico & Bluff</Text>
              </View>
              <View style={styles.playNowWrapper}>
                <Text style={[styles.playNowText, { color: '#F472B6' }]}>GIOCA</Text>
                <Ionicons name="chevron-forward" size={16} color="#F472B6" />
              </View>
            </View>
          </TouchableOpacity>
        </View>

        {/* Feature Highlights */}
        <View style={styles.featuresRow}>
          <View style={styles.featureItem}>
            <Ionicons name="airplane-outline" size={20} color={THEME.colors.success} />
            <Text style={styles.featureText}>100% Offline</Text>
          </View>
          <View style={styles.featureItem}>
            <Ionicons name="phone-portrait-outline" size={20} color={THEME.colors.accentCyan} />
            <Text style={styles.featureText}>1 Smartphone</Text>
          </View>
          <View style={styles.featureItem}>
            <Ionicons name="shield-checkmark-outline" size={20} color={THEME.colors.warning} />
            <Text style={styles.featureText}>Zero Account</Text>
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
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: THEME.radii.full,
    backgroundColor: THEME.colors.surface,
    borderWidth: 1,
    borderColor: THEME.colors.surfaceBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  headerLogoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerBrand: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: 2,
    marginLeft: 8,
  },
  headerActions: {
    flexDirection: 'row',
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: THEME.radii.full,
    backgroundColor: THEME.colors.surface,
    borderWidth: 1,
    borderColor: THEME.colors.surfaceBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  scrollContent: {
    paddingHorizontal: THEME.spacing.md,
    paddingBottom: THEME.spacing.xxl,
  },
  heroSection: {
    alignItems: 'center',
    marginTop: THEME.spacing.lg,
    marginBottom: THEME.spacing.xl,
  },
  heroBadge: {
    backgroundColor: THEME.colors.surfaceElevated,
    paddingHorizontal: THEME.spacing.md,
    paddingVertical: 4,
    borderRadius: THEME.radii.full,
    borderWidth: 1,
    borderColor: THEME.colors.primary,
    marginBottom: THEME.spacing.sm,
  },
  heroBadgeText: {
    color: THEME.colors.primaryLight,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  heroTitle: {
    color: THEME.colors.text,
    fontSize: 32,
    fontWeight: '900',
    textAlign: 'center',
  },
  heroSubtitle: {
    color: THEME.colors.textSecondary,
    fontSize: 14,
    textAlign: 'center',
    marginTop: THEME.spacing.xs,
    lineHeight: 20,
    paddingHorizontal: THEME.spacing.md,
  },
  modesContainer: {
    gap: THEME.spacing.md,
  },
  modeCard: {
    borderRadius: THEME.radii.xl,
    padding: THEME.spacing.lg,
    borderWidth: 1.5,
  },
  modeCardClassic: {
    backgroundColor: THEME.colors.surface,
    borderColor: THEME.colors.primary,
  },
  modeCardQuestion: {
    backgroundColor: THEME.colors.surface,
    borderColor: '#BE185D',
  },
  modeCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: THEME.spacing.md,
  },
  modeIconWrapper: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tagPill: {
    backgroundColor: '#312E81',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: THEME.radii.full,
  },
  tagPillText: {
    color: THEME.colors.primaryLight,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
  },
  modeTitle: {
    color: '#FFF',
    fontSize: 22,
    fontWeight: '800',
    marginBottom: THEME.spacing.xs,
  },
  modeDescription: {
    color: THEME.colors.textSecondary,
    fontSize: 13,
    lineHeight: 19,
    marginBottom: THEME.spacing.md,
  },
  modeCardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: THEME.colors.surfaceBorder,
    paddingTop: THEME.spacing.sm,
  },
  infoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoBadgeText: {
    color: THEME.colors.primaryLight,
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 6,
  },
  playNowWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  playNowText: {
    color: THEME.colors.primaryLight,
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 1,
    marginRight: 2,
  },
  featuresRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: THEME.spacing.xl,
    paddingVertical: THEME.spacing.md,
    backgroundColor: THEME.colors.surface,
    borderRadius: THEME.radii.lg,
    borderWidth: 1,
    borderColor: THEME.colors.surfaceBorder,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  featureText: {
    color: THEME.colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
});

