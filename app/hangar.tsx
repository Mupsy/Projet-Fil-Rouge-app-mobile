import React from 'react';
import { Text, StyleSheet, ScrollView, TouchableOpacity, View } from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { selectDrone } from '../store/slices/droneSlice';
import { DRONES } from '../constants/drones';
import ScreenBackground from '../components/ui/ScreenBackground';
import GlowCard from '../components/ui/GlowCard';
import { colors, spacing, typography, radii } from '../constants/theme';

export default function HangarScreen() {
  const selectedDrone = useSelector((state: any) => state.drone.selectedDrone);
  const dispatch = useDispatch();

  return (
    <ScreenBackground>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Sélectionnez votre drone</Text>

        {DRONES.map(drone => (
          <TouchableOpacity key={drone.id} onPress={() => dispatch(selectDrone(drone))} activeOpacity={0.85}>
            <GlowCard accent={selectedDrone.id === drone.id} style={styles.droneCard}>
              <View style={styles.droneHeader}>
                <Text style={styles.droneName}>{drone.name}</Text>
                {selectedDrone.id === drone.id && <Text style={styles.selectedBadge}>✓ SÉLECTIONNÉ</Text>}
              </View>
              <Text style={styles.droneDescription}>{drone.description}</Text>
              <View style={styles.stats}>
                {[
                  ['Vitesse max', `${drone.maxSpeed} m/s`],
                  ['Maniabilité', `${drone.maneuverability}/100`],
                  ['Batterie', `${drone.batteryCapacity}s`],
                ].map(([label, value]) => (
                  <View key={label} style={styles.statItem}>
                    <Text style={styles.statLabel}>{label}</Text>
                    <Text style={styles.statValue}>{value}</Text>
                  </View>
                ))}
              </View>
              <View style={styles.progressBars}>
                <View style={styles.progressBar}>
                  <View style={[styles.progressFill, { width: `${drone.maxSpeed * 2}%`, backgroundColor: colors.neonBlue }]} />
                </View>
                <View style={styles.progressBar}>
                  <View style={[styles.progressFill, { width: `${drone.maneuverability}%`, backgroundColor: colors.success }]} />
                </View>
                <View style={styles.progressBar}>
                  <View style={[styles.progressFill, { width: `${drone.batteryCapacity / 6}%`, backgroundColor: colors.warning }]} />
                </View>
              </View>
            </GlowCard>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.lg },
  title: { ...typography.title, fontSize: 22, marginBottom: spacing.md },
  droneCard: { marginBottom: spacing.md },
  droneHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  droneName: { fontSize: 20, fontWeight: '800', color: colors.textPrimary },
  selectedBadge: { backgroundColor: colors.neonBlue, color: '#06101F', paddingHorizontal: 10, paddingVertical: 5, borderRadius: radii.pill, fontSize: 11, fontWeight: 'bold', overflow: 'hidden' },
  droneDescription: { color: colors.textSecondary, marginBottom: 15 },
  stats: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  statItem: { alignItems: 'center' },
  statLabel: { color: colors.textMuted, fontSize: 12, marginBottom: 5 },
  statValue: { color: colors.textPrimary, fontSize: 16, fontWeight: 'bold' },
  progressBars: { gap: 8 },
  progressBar: { height: 6, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: '100%' },
});
