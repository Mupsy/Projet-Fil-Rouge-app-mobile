import React from 'react';
import { Text, StyleSheet, ScrollView, Switch, TouchableOpacity, View } from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { toggleGyro, setJoystickSensitivity, setGyroSensitivity } from '../store/slices/controlsSlice';
import ScreenBackground from '../components/ui/ScreenBackground';
import GlowCard from '../components/ui/GlowCard';
import { colors, spacing, typography } from '../constants/theme';

export default function SettingsScreen() {
  const controls = useSelector((state: any) => state.controls);
  const dispatch = useDispatch();

  return (
    <ScreenBackground>
      <ScrollView contentContainerStyle={styles.container}>
        <GlowCard style={styles.section}>
          <Text style={typography.sectionTitle}>Contrôles</Text>

          <View style={styles.setting}>
            <Text style={styles.settingLabel}>Contrôle gyroscopique</Text>
            <Switch value={controls.gyroEnabled} onValueChange={() => dispatch(toggleGyro())} trackColor={{ false: 'rgba(255,255,255,0.1)', true: colors.neonBlue }} />
          </View>

          <Text style={styles.settingLabel}>Sensibilité Joystick: {controls.joystickSensitivity.toFixed(1)}</Text>
          <View style={styles.slider}>
            <TouchableOpacity style={styles.sliderBtn} onPress={() => dispatch(setJoystickSensitivity(Math.max(0.5, +(controls.joystickSensitivity - 0.1).toFixed(1))))}>
              <Text style={styles.sliderBtnText}>-</Text>
            </TouchableOpacity>
            <View style={styles.sliderBar}>
              <View style={[styles.sliderFill, { width: `${controls.joystickSensitivity * 50}%` }]} />
            </View>
            <TouchableOpacity style={styles.sliderBtn} onPress={() => dispatch(setJoystickSensitivity(Math.min(2, +(controls.joystickSensitivity + 0.1).toFixed(1))))}>
              <Text style={styles.sliderBtnText}>+</Text>
            </TouchableOpacity>
          </View>

          {controls.gyroEnabled && (
            <>
              <Text style={styles.settingLabel}>Sensibilité Gyroscope: {controls.gyroSensitivity.toFixed(1)}</Text>
              <View style={styles.slider}>
                <TouchableOpacity style={styles.sliderBtn} onPress={() => dispatch(setGyroSensitivity(Math.max(0.5, +(controls.gyroSensitivity - 0.1).toFixed(1))))}>
                  <Text style={styles.sliderBtnText}>-</Text>
                </TouchableOpacity>
                <View style={styles.sliderBar}>
                  <View style={[styles.sliderFill, { width: `${controls.gyroSensitivity * 50}%` }]} />
                </View>
                <TouchableOpacity style={styles.sliderBtn} onPress={() => dispatch(setGyroSensitivity(Math.min(2, +(controls.gyroSensitivity + 0.1).toFixed(1))))}>
                  <Text style={styles.sliderBtnText}>+</Text>
                </TouchableOpacity>
              </View>
            </>
          )}
        </GlowCard>

        <GlowCard style={styles.section}>
          <Text style={typography.sectionTitle}>Audio</Text>
          <View style={styles.setting}>
            <Text style={styles.settingLabel}>Effets sonores</Text>
            <Switch value={true} trackColor={{ false: 'rgba(255,255,255,0.1)', true: colors.neonBlue }} />
          </View>
          <View style={[styles.setting, { borderBottomWidth: 0 }]}>
            <Text style={styles.settingLabel}>Musique</Text>
            <Switch value={true} trackColor={{ false: 'rgba(255,255,255,0.1)', true: colors.neonBlue }} />
          </View>
        </GlowCard>
      </ScrollView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.lg },
  section: { marginBottom: spacing.md },
  setting: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: colors.border },
  settingLabel: { color: colors.textSecondary, fontSize: 16, marginBottom: 10 },
  slider: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  sliderBtn: { backgroundColor: 'rgba(255,255,255,0.08)', width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: colors.border },
  sliderBtnText: { color: colors.textPrimary, fontSize: 24, fontWeight: 'bold' },
  sliderBar: { flex: 1, height: 8, backgroundColor: 'rgba(255,255,255,0.08)', marginHorizontal: 15, borderRadius: 4, overflow: 'hidden' },
  sliderFill: { height: '100%', backgroundColor: colors.neonBlue },
});
