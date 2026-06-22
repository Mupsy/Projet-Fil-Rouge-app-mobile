import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useSelector } from 'react-redux';
import { colors } from '../constants/theme';

export default function HUD() {
  const drone = useSelector((state: any) => state.drone);
  const speed = Math.round(Math.sqrt(
    Math.pow(drone.velocity.x, 2) +
    Math.pow(drone.velocity.y, 2) +
    Math.pow(drone.velocity.z, 2)
  ));

  return (
    <View style={styles.container} pointerEvents="none">
      <View style={styles.topLeft}>
        <View style={styles.hudItem}>
          <Text style={styles.hudLabel}>🔋 Batterie</Text>
          <View style={styles.batteryBar}>
            <View style={[styles.batteryFill, { width: `${drone.battery}%`, backgroundColor: drone.battery > 30 ? '#10B981' : '#EF4444' }]} />
          </View>
          <Text style={styles.hudValue}>{Math.round(drone.battery)}%</Text>
        </View>
      </View>
      <View style={styles.topRight}>
        <View style={styles.hudItem}>
          <Text style={styles.hudLabel}>⚡ Vitesse</Text>
          <Text style={styles.hudValueLarge}>{speed}</Text>
          <Text style={styles.hudUnit}>m/s</Text>
        </View>
      </View>
      <View style={styles.bottomLeft}>
        <View style={styles.hudItem}>
          <Text style={styles.hudLabel}>📏 Altitude</Text>
          <Text style={styles.hudValueLarge}>{Math.round(drone.position.y)}</Text>
          <Text style={styles.hudUnit}>m</Text>
        </View>
      </View>
      <View style={styles.bottomRight}>
        <View style={styles.minimap}>
          <Text style={styles.minimapText}>🗺️</Text>
          <View style={styles.playerDot} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  topLeft: { position: 'absolute', top: 60, left: 20 },
  topRight: { position: 'absolute', top: 60, right: 20 },
  bottomLeft: { position: 'absolute', bottom: 180, left: 20 },
  bottomRight: { position: 'absolute', bottom: 180, right: 20 },
  hudItem: { backgroundColor: 'rgba(8,10,20,0.7)', padding: 15, borderRadius: 12, minWidth: 120, borderWidth: 1, borderColor: colors.border },
  hudLabel: { color: colors.textSecondary, fontSize: 12, marginBottom: 5 },
  hudValue: { color: colors.textPrimary, fontSize: 18, fontWeight: 'bold' },
  hudValueLarge: { color: colors.textPrimary, fontSize: 32, fontWeight: 'bold' },
  hudUnit: { color: colors.textSecondary, fontSize: 14 },
  batteryBar: { height: 10, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 5, overflow: 'hidden', marginVertical: 5 },
  batteryFill: { height: '100%' },
  minimap: { width: 100, height: 100, backgroundColor: 'rgba(8,10,20,0.7)', borderRadius: 12, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: colors.border },
  minimapText: { fontSize: 40 },
  playerDot: { position: 'absolute', width: 10, height: 10, borderRadius: 5, backgroundColor: colors.neonBlue },
});