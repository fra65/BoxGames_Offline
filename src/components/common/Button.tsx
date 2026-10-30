import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
  Vibration,
} from 'react-native';
import { Colors, BorderRadius, Spacing } from '../../theme/colors';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg' | 'xl';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  icon?: React.ReactNode;
  haptic?: boolean;
  accentColor?: string;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'lg',
  disabled = false,
  loading = false,
  style,
  textStyle,
  icon,
  haptic = true,
  accentColor,
}) => {
  const handlePress = () => {
    if (disabled || loading) return;
    if (haptic) {
      try {
        Vibration.vibrate(15);
      } catch {
        // Fallback safely if vibration is not supported
      }
    }
    onPress();
  };

  const getContainerStyle = (): ViewStyle[] => {
    const list: ViewStyle[] = [styles.base, styles[`size_${size}`]];

    if (variant === 'primary') {
      list.push(styles.primary);
      if (accentColor) {
        list.push({ backgroundColor: accentColor });
      }
    } else if (variant === 'secondary') {
      list.push(styles.secondary);
    } else if (variant === 'outline') {
      list.push(styles.outline);
      if (accentColor) {
        list.push({ borderColor: accentColor });
      }
    } else if (variant === 'danger') {
      list.push(styles.danger);
    } else if (variant === 'ghost') {
      list.push(styles.ghost);
    }

    if (disabled) {
      list.push(styles.disabled);
    }

    if (style) {
      list.push(style);
    }

    return list;
  };

  const getTextStyle = (): TextStyle[] => {
    const list: TextStyle[] = [styles.baseText, styles[`textSize_${size}`]];

    if (variant === 'primary') {
      list.push(styles.primaryText);
    } else if (variant === 'secondary') {
      list.push(styles.secondaryText);
    } else if (variant === 'outline') {
      list.push(styles.outlineText);
      if (accentColor) {
        list.push({ color: accentColor });
      }
    } else if (variant === 'danger') {
      list.push(styles.dangerText);
    } else if (variant === 'ghost') {
      list.push(styles.ghostText);
    }

    if (disabled) {
      list.push(styles.disabledText);
    }

    if (textStyle) {
      list.push(textStyle);
    }

    return list;
  };

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={handlePress}
      disabled={disabled || loading}
      style={getContainerStyle()}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'primary' ? '#000' : Colors.text} />
      ) : (
        <>
          {icon}
          <Text style={getTextStyle()}>{title}</Text>
        </>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  base: {
    borderRadius: BorderRadius.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  size_sm: {
    paddingVertical: Spacing.xs + 2,
    paddingHorizontal: Spacing.md,
    minHeight: 38,
  },
  size_md: {
    paddingVertical: Spacing.sm + 2,
    paddingHorizontal: Spacing.lg,
    minHeight: 46,
  },
  size_lg: {
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
    minHeight: 56,
  },
  size_xl: {
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.xxl,
    minHeight: 64,
  },
  primary: {
    backgroundColor: Colors.primary,
  },
  secondary: {
    backgroundColor: Colors.surfaceElevated,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  outline: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: Colors.borderLight,
  },
  danger: {
    backgroundColor: Colors.danger,
  },
  ghost: {
    backgroundColor: 'transparent',
  },
  disabled: {
    opacity: 0.45,
    backgroundColor: Colors.surfaceElevated,
    borderColor: 'transparent',
  },
  baseText: {
    fontWeight: '700',
    textAlign: 'center',
    letterSpacing: 0.3,
  },
  textSize_sm: {
    fontSize: 14,
  },
  textSize_md: {
    fontSize: 16,
  },
  textSize_lg: {
    fontSize: 18,
  },
  textSize_xl: {
    fontSize: 20,
  },
  primaryText: {
    color: '#0E1015',
  },
  secondaryText: {
    color: Colors.text,
  },
  outlineText: {
    color: Colors.text,
  },
  dangerText: {
    color: '#FFFFFF',
  },
  ghostText: {
    color: Colors.textSecondary,
  },
  disabledText: {
    color: Colors.textMuted,
  },
});

