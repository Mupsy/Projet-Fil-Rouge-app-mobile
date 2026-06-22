import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, gradients } from '../../constants/theme';

export default function ScreenBackground({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return (
    <LinearGradient colors={gradients.background} style={[styles.fill, style]}>
      <View pointerEvents="none" style={[styles.glow, styles.glowBlue]} />
      <View pointerEvents="none" style={[styles.glow, styles.glowViolet]} />
      {children}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  glow: { position: 'absolute', width: 260, height: 260, borderRadius: 130, opacity: 0.16 },
  glowBlue: { top: -80, right: -60, backgroundColor: colors.neonBlue },
  glowViolet: { bottom: -60, left: -80, backgroundColor: colors.neonViolet },
});
