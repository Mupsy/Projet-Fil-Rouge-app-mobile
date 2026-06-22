import React from 'react';
import { Text, TouchableOpacity, StyleSheet, ScrollView, View } from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { logout } from '../store/slices/authSlice';
import ScreenBackground from '../components/ui/ScreenBackground';
import GlowCard from '../components/ui/GlowCard';
import GradientButton from '../components/ui/GradientButton';
import { colors, spacing, typography, radii } from '../constants/theme';

const MENU = [
  { href: '/hangar', icon: 'rocket-outline', label: 'Hangar' },
  { href: '/profile', icon: 'person-outline', label: 'Profil' },
  { href: '/settings', icon: 'settings-outline', label: 'Paramètres' },
] as const;

export default function HomeScreen() {
  const user = useSelector((state: any) => state.auth.user);
  const selectedDrone = useSelector((state: any) => state.drone.selectedDrone);
  const dispatch = useDispatch();

  const handleLogout = () => {
    dispatch(logout());
    router.replace('/login');
  };

  if (!user) return null;

  return (
    <ScreenBackground>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <View>
            <Text style={styles.welcome}>Bienvenue, {user.username}!</Text>
            <Text style={styles.level}>Niveau {user.level} • {user.experience} XP</Text>
          </View>
          <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
            <Ionicons name="log-out-outline" size={16} color={colors.danger} />
            <Text style={styles.logoutText}>Déconnexion</Text>
          </TouchableOpacity>
        </View>

        <GlowCard accent style={styles.droneCard}>
          <Text style={typography.sectionTitle}>Drone sélectionné</Text>
          <Text style={styles.droneName}>{selectedDrone.name}</Text>
          <Text style={styles.droneStats}>
            Vitesse max: {selectedDrone.maxSpeed} m/s · Batterie: {selectedDrone.batteryCapacity}s
          </Text>
        </GlowCard>

        <GradientButton label="▶ VOLER MAINTENANT" onPress={() => router.push('/game')} style={styles.playButton} />

        <View style={styles.menu}>
          {MENU.map(item => (
            <TouchableOpacity key={item.href} style={styles.menuItem} onPress={() => router.push(item.href)}>
              <Ionicons name={item.icon} size={28} color={colors.neonBlue} />
              <Text style={styles.menuText}>{item.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.lg, paddingTop: 50 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.lg },
  welcome: { ...typography.title, fontSize: 22 },
  level: { ...typography.subtitle, marginTop: 4 },
  logoutBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(255,92,122,0.12)', borderWidth: 1, borderColor: colors.danger, paddingHorizontal: 12, paddingVertical: 8, borderRadius: radii.pill },
  logoutText: { color: colors.danger, fontWeight: '700', fontSize: 12 },
  droneCard: { marginBottom: spacing.md },
  droneName: { fontSize: 24, fontWeight: '800', color: colors.neonBlue, marginTop: 6, marginBottom: 4 },
  droneStats: { color: colors.textSecondary, fontSize: 14 },
  playButton: { marginBottom: spacing.lg },
  menu: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sm },
  menuItem: { flex: 1, backgroundColor: 'rgba(22,27,46,0.6)', borderWidth: 1, borderColor: colors.border, paddingVertical: 20, borderRadius: radii.md, alignItems: 'center', gap: 8 },
  menuText: { color: colors.textPrimary, fontSize: 13, fontWeight: '600' },
});
