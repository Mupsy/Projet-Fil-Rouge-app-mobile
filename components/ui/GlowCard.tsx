import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import { colors, radii } from '../../constants/theme';

export default function GlowCard({
  children,
  style,
  accent = false,
}: {
  children: React.ReactNode;
  style?: ViewStyle | ViewStyle[];
  accent?: boolean;
}) {
  return (
    <View style={[styles.wrap, accent && styles.accentBorder, style]}>
      <BlurView intensity={40} tint="dark" style={styles.blur}>
        <View style={styles.inner}>{children}</View>
      </BlurView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    backgroundColor: 'rgba(22,27,46,0.5)',
  },
  accentBorder: {
    borderColor: colors.borderStrong,
  },
  blur: { flex: 1 },
  inner: { padding: 18 },
});
