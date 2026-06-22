import React, { useEffect, useRef, useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import websocketService from '../services/websocket';
import { colors } from '../constants/theme';

const MIN_FRAME_INTERVAL_MS = 1000 / 24; // caps render rate so the JS/UI thread never gets flooded

export default function CameraFeed({ waitingLabel }: { waitingLabel: string }) {
  const [uri, setUri] = useState<string | null>(null);
  const [resolution, setResolution] = useState<{ width: number; height: number } | null>(null);
  const [fps, setFps] = useState(0);
  const lastFrameAt = useRef(0);
  const frameCount = useRef(0);

  useEffect(() => {
    const off = websocketService.onFrame((frameUri: string) => {
      const now = Date.now();
      if (now - lastFrameAt.current < MIN_FRAME_INTERVAL_MS) return;
      lastFrameAt.current = now;
      frameCount.current += 1;
      setUri(frameUri);
    });
    const fpsInterval = setInterval(() => {
      setFps(frameCount.current);
      frameCount.current = 0;
    }, 1000);
    return () => {
      off();
      clearInterval(fpsInterval);
    };
  }, []);

  if (!uri) {
    return (
      <View style={styles.placeholder}>
        <Text style={styles.placeholderText}>{waitingLabel}</Text>
      </View>
    );
  }

  return (
    <View style={styles.fill}>
      <Image
        source={{ uri }}
        style={styles.feed}
        resizeMode="cover"
        fadeDuration={0}
        onLoad={(e) => {
          const source = e.nativeEvent?.source;
          if (source?.width && source?.height) {
            setResolution({ width: source.width, height: source.height });
          }
        }}
      />
      <View pointerEvents="none" style={styles.overlay}>
        <View style={styles.crosshair}>
          <View style={styles.crosshairV} />
          <View style={styles.crosshairH} />
        </View>
        <Text style={[styles.corner, styles.cornerTL]}>{fps} FPS</Text>
        <Text style={[styles.corner, styles.cornerTR]}>
          {resolution ? `${resolution.width}×${resolution.height}` : '--×--'}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  feed: { width: '100%', height: '100%' },
  placeholder: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  placeholderText: { color: colors.textSecondary, fontSize: 16, textAlign: 'center', paddingHorizontal: 30 },
  overlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  crosshair: { position: 'absolute', top: '50%', left: '50%', width: 36, height: 36, marginLeft: -18, marginTop: -18 },
  crosshairV: { position: 'absolute', left: '50%', top: 0, bottom: 0, width: 1, backgroundColor: colors.neonBlue, opacity: 0.6 },
  crosshairH: { position: 'absolute', top: '50%', left: 0, right: 0, height: 1, backgroundColor: colors.neonBlue, opacity: 0.6 },
  corner: {
    position: 'absolute',
    top: 12,
    color: colors.neonBlue,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    textShadowColor: colors.neonBlue,
    textShadowRadius: 6,
  },
  cornerTL: { left: 14 },
  cornerTR: { right: 14, color: colors.neonViolet, textShadowColor: colors.neonViolet },
});
