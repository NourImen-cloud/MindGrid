import React from 'react';
import {
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  ViewStyle,
} from 'react-native';
import { useTheme } from '../../hooks/useTheme';

interface CozyButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'accent' | 'ghost';
  icon?: React.ReactNode;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  compact?: boolean;
}

export function CozyButton({
  label,
  onPress,
  variant = 'primary',
  icon,
  disabled = false,
  style,
  compact = false,
}: CozyButtonProps) {
  const palette = useTheme();

  const bgColor =
    variant === 'primary'
      ? palette.primary
      : variant === 'accent'
      ? palette.accent
      : variant === 'secondary'
      ? palette.surfaceAlt
      : 'transparent';

  const textColor =
    variant === 'primary'
      ? palette.primaryText
      : variant === 'accent'
      ? '#2B3A42'
      : palette.text;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        compact ? styles.compact : styles.regular,
        {
          backgroundColor: bgColor,
          borderColor: variant === 'ghost' ? palette.cardBorder : 'transparent',
          borderWidth: variant === 'ghost' ? 1.5 : 0,
          opacity: disabled ? 0.45 : pressed ? 0.85 : 1,
        },
        style,
      ]}
    >
      {icon}
      <Text style={[styles.label, { color: textColor }, compact && styles.compactLabel]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 16,
  },
  regular: {
    paddingVertical: 13,
    paddingHorizontal: 18,
  },
  compact: {
    paddingVertical: 9,
    paddingHorizontal: 13,
  },
  label: {
    fontSize: 15,
    fontWeight: '700',
  },
  compactLabel: {
    fontSize: 13,
  },
});
