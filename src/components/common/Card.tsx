import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { Colors, BorderRadius, Spacing } from '../../theme/colors';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  elevated?: boolean;
  borderColor?: string;
  glowColor?: string;
}

export const Card: React.FC<CardProps> = ({
  children,
  style,
  elevated = false,
  borderColor,
  glowColor,
}) => {
  return (
    <View
      style={[
        styles.base,
        elevated ? styles.elevated : styles.flat,
        borderColor ? { borderColor } : null,
        glowColor
          ? {
              shadowColor: glowColor,
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.35,
              shadowRadius: 12,
              elevation: 4,
            }
          : null,
        style,
      ]}
    >
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  base: {
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  flat: {
    backgroundColor: Colors.surface,
  },
  elevated: {
    backgroundColor: Colors.surfaceElevated,
  },
});

