import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Vibration } from 'react-native';
import { Colors, BorderRadius, Spacing } from '../../theme/colors';

interface NumericSelectorProps {
  value: number | null;
  onChange: (val: number) => void;
  accentColor?: string;
}

export const NumericSelector: React.FC<NumericSelectorProps> = ({
  value,
  onChange,
  accentColor = Colors.primary,
}) => {
  const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

  const handleSelect = (num: number) => {
    try {
      Vibration.vibrate(10);
    } catch {
      // Ignore
    }
    onChange(num);
  };

  return (
    <View style={styles.container}>
      <View style={styles.grid}>
        {numbers.map((num) => {
          const isSelected = value === num;
          return (
            <TouchableOpacity
              key={num}
              activeOpacity={0.7}
              onPress={() => handleSelect(num)}
              style={[
                styles.numberButton,
                isSelected
                  ? [
                      styles.selectedButton,
                      {
                        backgroundColor: accentColor,
                        borderColor: accentColor,
                        shadowColor: accentColor,
                      },
                    ]
                  : styles.unselectedButton,
              ]}
            >
              <Text
                style={[
                  styles.numberText,
                  isSelected ? styles.selectedText : styles.unselectedText,
                ]}
              >
                {num}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.scaleLabels}>
        <Text style={styles.scaleText}>1 = Per niente / Mai</Text>
        <Text style={styles.scaleText}>10 = Estremamente / Sempre</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    alignItems: 'center',
    marginVertical: Spacing.md,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: Spacing.sm,
    width: '100%',
    maxWidth: 360,
  },
  numberButton: {
    width: 60,
    height: 60,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
  },
  unselectedButton: {
    backgroundColor: Colors.surfaceElevated,
    borderColor: Colors.borderLight,
  },
  selectedButton: {
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.45,
    shadowRadius: 10,
    elevation: 6,
    transform: [{ scale: 1.08 }],
  },
  numberText: {
    fontSize: 22,
    fontWeight: '800',
  },
  unselectedText: {
    color: Colors.text,
  },
  selectedText: {
    color: '#0E1015',
  },
  scaleLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    maxWidth: 360,
    marginTop: Spacing.md,
    paddingHorizontal: Spacing.xs,
  },
  scaleText: {
    fontSize: 12,
    color: Colors.textMuted,
    fontWeight: '600',
  },
});

