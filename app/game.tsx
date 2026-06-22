import React, { useEffect, useRef, useState } from 'react';
import { View, StyleSheet, TouchableOpacity, Text, Image } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { router } from 'expo-router';
import Joystick from '../components/Joystick';
import HUD from '../components/HUD';
import websocketService from '../services/websocket';
import { updatePosition, updateBattery } from '../store/slices/droneSlice';
import { setGameState } from '../store/slices/gameSlice';
import { colors, radii, spacing } from '../constants/theme';

const BOOST_THROTTLE = 1;
const BOOST_DURATION_MS = 800;

export default function GameScreen() {
  const dispatch = useDispatch();
  const drone = useSelector((state: any) => state.drone);
  const [isPaused, setIsPaused] = useState(false);
  const [frameUri, setFrameUri] = useState<string | null>(null);
  const [wsStatus, setWsStatus] = useState<'connecting' | 'connected' | 'disconnected' | 'error'>('connecting');

  // Inputs from both joysticks merged into one continuous DroneInputs payload {t,p,r,y}
  const inputs = useRef({ t: 0, p: 0, r: 0, y: 0 });
  const boostUntil = useRef(0);

  const sendMergedInputs = () => {
    const boosted = Date.now() < boostUntil.current;
    websocketService.sendInputs({
      ...inputs.current,
      t: boosted ? BOOST_THROTTLE : inputs.current.t,
    });
  };

  useEffect(() => {
    websocketService.connect();
    const offStatus = websocketService.onStatusChange(setWsStatus);
    const offFrame = websocketService.onFrame(setFrameUri);
    const offMessage = websocketService.onMessage((payload: any) => dispatch(setGameState(payload)));

    const batteryInterval = setInterval(() => {
      dispatch(updateBattery(drone.battery - 0.1));
    }, 1000);

    return () => {
      clearInterval(batteryInterval);
      offStatus();
      offFrame();
      offMessage();
      websocketService.disconnect();
    };
  }, []);

  // Joystick GAUCHE — Throttle (t) + Yaw (y)
  const handleLeftJoystick = (data: { x: number; y: number }) => {
    inputs.current.t = -data.y;
    inputs.current.y = data.x;
    sendMergedInputs();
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
    sendMergedInputs();
    dispatch(updatePosition({
      x: drone.position.x + (data.x * 0.5),
      y: drone.position.y,
      z: drone.position.z + (-data.y * 0.5),
    }));
  };

  const handleBoost = () => {
    boostUntil.current = Date.now() + BOOST_DURATION_MS;
    sendMergedInputs();
  };

  return (
    <View style={styles.container}>
      <View style={styles.cameraView}>
        {frameUri ? (
          <Image source={{ uri: frameUri }} style={styles.cameraFeed} resizeMode="cover" />
        ) : (
          <>
            <Text style={styles.cameraText}>
              {wsStatus === 'connected' ? '📡 En attente du flux Unity…' : '📡 Connexion au backend…'}
            </Text>
            <Text style={styles.positionText}>
              X:{drone.position.x.toFixed(1)} Y:{drone.position.y.toFixed(1)} Z:{drone.position.z.toFixed(1)}
            </Text>
          </>
        )}
      </View>

      <HUD />

      <TouchableOpacity style={styles.pauseBtn} onPress={() => setIsPaused(!isPaused)}>
        <Text style={styles.pauseText}>{isPaused ? '▶' : '⏸'}</Text>
      </TouchableOpacity>

      <View style={styles.controls}>
        <View style={styles.joystickZone}>
          <Text style={styles.joystickLabel}>THROTTLE / YAW</Text>
          <Joystick onMove={handleLeftJoystick} />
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
  cameraView: { flex: 1, backgroundColor: colors.bgTop, justifyContent: 'center', alignItems: 'center' },
  cameraFeed: { width: '100%', height: '100%' },
  cameraText: { color: colors.textPrimary, fontSize: 20, marginBottom: 20 },
  positionText: { color: colors.textSecondary, fontSize: 14 },
  pauseBtn: { position: 'absolute', top: 50, right: 20, backgroundColor: 'rgba(8,10,20,0.7)', width: 50, height: 50, borderRadius: 25, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: colors.border },
  pauseText: { color: colors.textPrimary, fontSize: 24 },
  controls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: 15,
    backgroundColor: 'rgba(5,6,15,0.85)',
    borderTopWidth: 1,
    borderTopColor: colors.border,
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
