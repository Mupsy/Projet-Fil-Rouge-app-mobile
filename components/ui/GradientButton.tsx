import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, gradients, radii, glow } from '../../constants/theme';

type Variant = 'primary' | 'danger' | 'success';

const VARIANT_COLORS: Record<Variant, readonly [string, string]> = {
  primary: gradients.primaryButton,
  danger: gradients.dangerButton,
  success: gradients.successButton,
};

export default function GradientButton({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  style,
}: {
  label: string;
  onPress: () => void;
  variant?: Variant;
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.85}
      style={[disabled && styles.disabled, style]}
    >
      <LinearGradient colors={VARIANT_COLORS[variant]} style={[styles.button, glow.blue]}>
        {loading ? <ActivityIndicator color={colors.textPrimary} /> : <Text style={styles.label}>{label}</Text>}
      </LinearGradient>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: radii.sm,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { color: colors.textPrimary, fontSize: 17, fontWeight: '700', letterSpacing: 0.3 },
  disabled: { opacity: 0.5 },
});
