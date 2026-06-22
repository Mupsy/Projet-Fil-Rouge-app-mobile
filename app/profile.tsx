import React from 'react';
import { Text, StyleSheet, ScrollView, Image, View } from 'react-native';
import { useSelector } from 'react-redux';
import ScreenBackground from '../components/ui/ScreenBackground';
import GlowCard from '../components/ui/GlowCard';
import { colors, spacing, typography, radii } from '../constants/theme';

export default function ProfileScreen() {
  const user = useSelector((state: any) => state.auth.user);

  if (!user) return null;

  const stats = [
    ['Temps de vol total', `${user.totalFlightTime ?? 0}h`],
    ['Distance parcourue', `${user.totalDistance ?? 0} km`],
    ['Lieux découverts', user.locationsDiscovered ?? 0],
    ['Crashs totaux', user.totalCrashes ?? 0],
  ];
  const records = [
    ['Altitude maximale', `${user.maxAltitude ?? 0} m`],
    ['Vitesse maximale', `${user.maxSpeed ?? 0} m/s`],
  ];

  return (
    <ScreenBackground>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <Image source={{ uri: user.avatarUrl }} style={styles.avatar} />
          <Text style={styles.username}>{user.username}</Text>
          <Text style={styles.level}>Niveau {user.level}</Text>
        </View>

        <View style={styles.xpBar}>
          <View style={[styles.xpFill, { width: `${(user.experience % 1000) / 10}%` }]} />
          <Text style={styles.xpText}>{user.experience} / {(user.level + 1) * 1000} XP</Text>
        </View>

        <GlowCard style={styles.section}>
          <Text style={typography.sectionTitle}>Statistiques</Text>
          {stats.map(([label, value]) => (
            <View key={label} style={styles.statRow}>
              <Text style={styles.statLabel}>{label}</Text>
              <Text style={styles.statValue}>{value}</Text>
            </View>
          ))}
        </GlowCard>

        <GlowCard style={styles.section}>
          <Text style={typography.sectionTitle}>Records</Text>
          {records.map(([label, value]) => (
            <View key={label} style={styles.statRow}>
              <Text style={styles.statLabel}>{label}</Text>
              <Text style={styles.statValue}>{value}</Text>
            </View>
          ))}
        </GlowCard>
      </ScrollView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.lg },
  header: { alignItems: 'center', paddingTop: 20, paddingBottom: 20 },
  avatar: { width: 100, height: 100, borderRadius: 50, marginBottom: 15, borderWidth: 2, borderColor: colors.neonBlue },
  username: { fontSize: 24, fontWeight: '800', color: colors.textPrimary, marginBottom: 5 },
  level: { fontSize: 16, color: colors.neonBlue },
  xpBar: { height: 30, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: radii.pill, overflow: 'hidden', justifyContent: 'center', marginBottom: spacing.md, borderWidth: 1, borderColor: colors.border },
  xpFill: { position: 'absolute', left: 0, top: 0, bottom: 0, backgroundColor: colors.neonBlue },
  xpText: { color: colors.textPrimary, textAlign: 'center', fontWeight: 'bold', zIndex: 1 },
  section: { marginBottom: spacing.md },
  statRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.border },
  statLabel: { color: colors.textSecondary, fontSize: 15 },
  statValue: { color: colors.textPrimary, fontSize: 15, fontWeight: 'bold' },
});
