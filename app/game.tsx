import React, { useEffect, useRef, useState } from 'react';
import { View, StyleSheet, TouchableOpacity, Text } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { router } from 'expo-router';
import Joystick from '../components/Joystick';
import HUD from '../components/HUD';
import CameraFeed from '../components/CameraFeed';
import websocketService from '../services/websocket';
import { updatePosition } from '../store/slices/droneSlice';
import { setGameState } from '../store/slices/gameSlice';
import { colors, radii, spacing } from '../constants/theme';

const SEND_RATE_MS = 50; // 20Hz continuous link, independent of touch events — matches DroneInputs on the backend

export default function GameScreen() {
  const dispatch = useDispatch();
  const drone = useSelector((state: any) => state.drone);
  const [wsStatus, setWsStatus] = useState<'connecting' | 'connected' | 'disconnected' | 'error'>('connecting');

  // Inputs from both joysticks merged into one continuous DroneInputs payload {t,p,r,y}
  const inputs = useRef({ t: 0, p: 0, r: 0, y: 0 });

  useEffect(() => {
    websocketService.connect();
    const offStatus = websocketService.onStatusChange(setWsStatus);
    const offMessage = websocketService.onMessage((payload: any) => dispatch(setGameState(payload)));

    // Send the current stick state on a fixed clock so the link stays alive even while
    // a stick is held steady (touch events only fire on movement, not while idle).
    const sendInterval = setInterval(() => {
      websocketService.sendInputs(inputs.current);
    }, SEND_RATE_MS);

    return () => {
      clearInterval(sendInterval);
      offStatus();
      offMessage();
      websocketService.disconnect();
    };
  }, []);

  // Joystick GAUCHE — Throttle (t, sticky) + Yaw (y, auto-centré)
  const handleLeftJoystick = (data: { x: number; y: number }) => {
    inputs.current.t = -data.y;
    inputs.current.y = data.x;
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
    dispatch(updatePosition({
      x: drone.position.x + (data.x * 0.5),
      y: drone.position.y,
      z: drone.position.z + (-data.y * 0.5),
    }));
  };

  return (
    <View style={styles.container}>
      <View style={styles.cameraView}>
        <CameraFeed waitingLabel={wsStatus === 'connected' ? '📡 En attente du flux Unity…' : '📡 Connexion au backend…'} />
      </View>

      <HUD />

      <View style={styles.bottomOverlay} pointerEvents="box-none">
        <View style={styles.controls}>
          <View style={styles.joystickZone}>
            <Joystick onMove={handleLeftJoystick} stickyY />
          </View>

          <TouchableOpacity style={styles.quitBtn} onPress={() => router.back()}>
            <Text style={styles.quitText}>Quitter</Text>
          </TouchableOpacity>

          <View style={styles.joystickZone}>
            <Joystick onMove={handleRightJoystick} />
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  cameraView: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: colors.bgTop },
  bottomOverlay: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  controls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: 15,
    paddingBottom: 25,
  },
  joystickZone: { alignItems: 'center', gap: 5 },
  quitBtn: { backgroundColor: 'rgba(8,10,20,0.55)', borderWidth: 1, borderColor: colors.danger, paddingHorizontal: 25, paddingVertical: 12, borderRadius: radii.sm },
  quitText: { color: colors.danger, fontSize: 14, fontWeight: 'bold' },
});
