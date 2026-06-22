import React, { useEffect, useRef, useState } from 'react';
import { View, StyleSheet, TouchableOpacity, Text } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { router } from 'expo-router';
import Joystick from '../components/Joystick';
import HUD from '../components/HUD';
import CameraFeed from '../components/CameraFeed';
import websocketService from '../services/websocket';
import { updatePosition, updateBattery } from '../store/slices/droneSlice';
import { setGameState } from '../store/slices/gameSlice';
import { colors, radii, spacing } from '../constants/theme';

const BOOST_THROTTLE = 1;
const BOOST_DURATION_MS = 800;
const SEND_RATE_MS = 50; // 20Hz continuous link, independent of touch events — matches DroneInputs on the backend

export default function GameScreen() {
  const dispatch = useDispatch();
  const drone = useSelector((state: any) => state.drone);
  const [isPaused, setIsPaused] = useState(false);
  const [wsStatus, setWsStatus] = useState<'connecting' | 'connected' | 'disconnected' | 'error'>('connecting');
  const [telemetry, setTelemetry] = useState({ t: 0, p: 0, r: 0, y: 0 });

  // Inputs from both joysticks merged into one continuous DroneInputs payload {t,p,r,y}
  const inputs = useRef({ t: 0, p: 0, r: 0, y: 0 });
  const boostUntil = useRef(0);

  useEffect(() => {
    websocketService.connect();
    const offStatus = websocketService.onStatusChange(setWsStatus);
    const offMessage = websocketService.onMessage((payload: any) => dispatch(setGameState(payload)));

    // Send the current stick state on a fixed clock so the link stays alive even while
    // a stick is held steady (touch events only fire on movement, not while idle).
    const sendInterval = setInterval(() => {
      const boosted = Date.now() < boostUntil.current;
      websocketService.sendInputs({
        ...inputs.current,
        t: boosted ? BOOST_THROTTLE : inputs.current.t,
      });
    }, SEND_RATE_MS);

    const batteryInterval = setInterval(() => {
      dispatch(updateBattery(drone.battery - 0.1));
    }, 1000);

    return () => {
      clearInterval(sendInterval);
      clearInterval(batteryInterval);
      offStatus();
      offMessage();
      websocketService.disconnect();
    };
  }, []);

  // Joystick GAUCHE — Throttle (t, sticky) + Yaw (y, auto-centré)
  const handleLeftJoystick = (data: { x: number; y: number }) => {
    inputs.current.t = -data.y;
    inputs.current.y = data.x;
    setTelemetry({ ...inputs.current });
    dispatch(updatePosition({
      x: drone.position.x,
      y: drone.position.y + (-data.y * 0.5),
      z: drone.position.z,
    }));
  };

  // Joystick DROITE — Pitch (p) + Roll (r)
  const handleRightJoystick = (data: { x: number; y: number }) => {
    inputs.current.p = -data.y;
    inputs.current.r = data.x;
    setTelemetry({ ...inputs.current });
    dispatch(updatePosition({
      x: drone.position.x + (data.x * 0.5),
      y: drone.position.y,
      z: drone.position.z + (-data.y * 0.5),
    }));
  };

  const handleBoost = () => {
    boostUntil.current = Date.now() + BOOST_DURATION_MS;
  };

  return (
    <View style={styles.container}>
      <View style={styles.cameraView}>
        <CameraFeed waitingLabel={wsStatus === 'connected' ? '📡 En attente du flux Unity…' : '📡 Connexion au backend…'} />
      </View>

      <HUD />

      <TouchableOpacity style={styles.pauseBtn} onPress={() => setIsPaused(!isPaused)}>
        <Text style={styles.pauseText}>{isPaused ? '▶' : '⏸'}</Text>
      </TouchableOpacity>

      <View style={styles.bottomOverlay} pointerEvents="box-none">
        <View style={styles.telemetryBar} pointerEvents="none">
          {[
            ['T', telemetry.t, false],
            ['P', telemetry.p, true],
            ['R', telemetry.r, true],
            ['Y', telemetry.y, true],
          ].map(([label, value, bipolar]: any) => (
            <View key={label} style={styles.telemetryItem}>
              <Text style={styles.telemetryLabel}>{label}</Text>
              <View style={styles.telemetryBarTrack}>
                {bipolar && <View style={styles.telemetryBarCenter} />}
                <View
                  style={[
                    styles.telemetryBarFill,
                    bipolar
                      ? { left: value >= 0 ? '50%' : `${50 + value * 50}%`, width: `${Math.abs(value) * 50}%` }
                      : { left: 0, width: `${Math.max(0, value) * 100}%` },
                  ]}
                />
              </View>
              <Text style={styles.telemetryValue}>{value.toFixed(2)}</Text>
            </View>
          ))}
        </View>

        <View style={styles.controls}>
          <View style={styles.joystickZone}>
            <Text style={styles.joystickLabel}>THROTTLE / YAW</Text>
            <Joystick onMove={handleLeftJoystick} stickyY />
          </View>

          <View style={styles.centerControls}>
            <TouchableOpacity style={styles.boostBtn} onPress={handleBoost}>
              <Text style={styles.boostText}>⚡ BOOST</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.quitBtn} onPress={() => router.back()}>
              <Text style={styles.quitText}>Quitter</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.joystickZone}>
            <Text style={styles.joystickLabel}>PITCH / ROLL</Text>
            <Joystick onMove={handleRightJoystick} />
          </View>
        </View>
      </View>

      {isPaused && (
        <View style={styles.pauseMenu}>
          <Text style={styles.pauseTitle}>PAUSE</Text>
          <TouchableOpacity style={styles.pauseOption} onPress={() => setIsPaused(false)}>
            <Text style={styles.pauseOptionText}>Reprendre</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.pauseOption} onPress={() => router.back()}>
            <Text style={styles.pauseOptionText}>Quitter</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  cameraView: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: colors.bgTop },
  pauseBtn: { position: 'absolute', top: 50, right: 20, backgroundColor: 'rgba(8,10,20,0.7)', width: 50, height: 50, borderRadius: 25, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: colors.border },
  pauseText: { color: colors.textPrimary, fontSize: 24 },
  bottomOverlay: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  telemetryBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: 10,
    backgroundColor: 'rgba(5,6,15,0.55)',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: 10,
  },
  telemetryItem: { flex: 1, alignItems: 'center', gap: 4 },
  telemetryLabel: { color: colors.neonBlue, fontSize: 10, fontWeight: '700', letterSpacing: 1 },
  telemetryBarTrack: { width: '100%', height: 5, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.08)', overflow: 'hidden', position: 'relative' },
  telemetryBarCenter: { position: 'absolute', left: '50%', top: 0, bottom: 0, width: 1, backgroundColor: colors.border },
  telemetryBarFill: { position: 'absolute', top: 0, bottom: 0, backgroundColor: colors.neonBlue },
  telemetryValue: { color: colors.textMuted, fontSize: 10, fontFamily: 'monospace' },
  controls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: 15,
    paddingBottom: 25,
    backgroundColor: 'rgba(5,6,15,0.55)',
  },
  joystickZone: { alignItems: 'center', gap: 5 },
  joystickLabel: { color: colors.textMuted, fontSize: 10, fontWeight: 'bold', letterSpacing: 1 },
  centerControls: { alignItems: 'center', gap: 10 },
  boostBtn: { backgroundColor: colors.warning, paddingHorizontal: 25, paddingVertical: 12, borderRadius: radii.sm },
  boostText: { color: '#1A1300', fontSize: 14, fontWeight: 'bold' },
  quitBtn: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.danger, paddingHorizontal: 25, paddingVertical: 12, borderRadius: radii.sm },
  quitText: { color: colors.danger, fontSize: 14, fontWeight: 'bold' },
  pauseMenu: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(5,6,15,0.92)', justifyContent: 'center', alignItems: 'center' },
  pauseTitle: { color: colors.textPrimary, fontSize: 48, fontWeight: 'bold', marginBottom: 50, letterSpacing: 2 },
  pauseOption: { backgroundColor: colors.neonBlue, paddingHorizontal: 50, paddingVertical: 15, borderRadius: radii.sm, marginBottom: 20, minWidth: 200, alignItems: 'center' },
  pauseOptionText: { color: colors.textPrimary, fontSize: 18, fontWeight: 'bold' },
});
