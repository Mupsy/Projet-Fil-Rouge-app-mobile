import React, { useRef, useState } from 'react';
import { View, StyleSheet, PanResponder, Platform } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { colors } from '../constants/theme';

const RADIUS = 60;  // rayon max du stick
const OUTER = 140;  // taille du cercle extérieur
const INNER = 50;   // taille du stick

export default function Joystick({
  onMove,
  stickyY = false,
}: {
  onMove: (data: { x: number; y: number }) => void;
  /** When true, the Y axis doesn't spring back to center on release (real throttle-stick behavior). */
  stickyY?: boolean;
}) {
  const stickX = useSharedValue(0);
  const stickY = useSharedValue(0);

  const clamp = (val: number, max: number) => Math.max(-max, Math.min(max, val));
  const normalize = (val: number) => val / RADIUS;

  const moveTo = (dx: number, dy: number) => {
    const cx = clamp(dx, RADIUS);
    const cy = clamp(dy, RADIUS);
    stickX.value = cx;
    stickY.value = cy;
    onMove({ x: normalize(cx), y: normalize(cy) });
  };

  const release = () => {
    stickX.value = withSpring(0, { damping: 15, stiffness: 200 });
    if (stickyY) {
      onMove({ x: 0, y: normalize(stickY.value) });
    } else {
      stickY.value = withSpring(0, { damping: 15, stiffness: 200 });
      onMove({ x: 0, y: 0 });
    }
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: stickX.value }, { translateY: stickY.value }],
  }));

  // ===== NATIVE =====
  if (Platform.OS !== 'web') {
    const panResponder = useRef(
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onPanResponderMove: (_, g) => moveTo(g.dx, g.dy),
        onPanResponderRelease: release,
        onPanResponderTerminate: release,
      })
    ).current;

    return (
      <View style={styles.outer} {...panResponder.panHandlers}>
        <Animated.View style={[styles.inner, animatedStyle]} />
      </View>
    );
  }

  // ===== WEB =====
  const isDragging = useRef(false);
  const originRef = useRef({ x: 0, y: 0 });
  const containerRef = useRef<any>(null);

  const getOffset = (clientX: number, clientY: number) => {
    if (!containerRef.current) return { dx: 0, dy: 0 };
    const rect = containerRef.current.getBoundingClientRect();
    return {
      dx: clientX - (rect.left + rect.width / 2),
      dy: clientY - (rect.top + rect.height / 2),
    };
  };

  return (
    <div
      ref={containerRef}
      style={{
        width: OUTER, height: OUTER, borderRadius: '50%',
        backgroundColor: 'rgba(61,169,252,0.08)',
        border: `2px solid ${colors.border}`,
        display: 'flex', justifyContent: 'center', alignItems: 'center',
        cursor: 'grab', userSelect: 'none', position: 'relative', flexShrink: 0,
      }}
      onMouseDown={(e) => {
        isDragging.current = true;
        const { dx, dy } = getOffset(e.clientX, e.clientY);
        moveTo(dx, dy);
      }}
      onMouseMove={(e) => {
        if (!isDragging.current) return;
        const { dx, dy } = getOffset(e.clientX, e.clientY);
        moveTo(dx, dy);
      }}
      onMouseUp={release}
      onMouseLeave={release}
      onTouchStart={(e) => {
        isDragging.current = true;
        const { dx, dy } = getOffset(e.touches[0].clientX, e.touches[0].clientY);
        moveTo(dx, dy);
      }}
      onTouchMove={(e) => {
        const { dx, dy } = getOffset(e.touches[0].clientX, e.touches[0].clientY);
        moveTo(dx, dy);
      }}
      onTouchEnd={release}
    >
      <Animated.View style={[styles.inner, animatedStyle]} />
    </div>
  );
}

const styles = StyleSheet.create({
  outer: {
    width: OUTER, height: OUTER, borderRadius: OUTER / 2,
    backgroundColor: 'rgba(61,169,252,0.08)',
    borderWidth: 2, borderColor: colors.border,
    justifyContent: 'center', alignItems: 'center',
  },
  inner: {
    width: INNER, height: INNER, borderRadius: INNER / 2,
    backgroundColor: colors.neonBlue,
    borderWidth: 2, borderColor: colors.neonViolet,
    shadowColor: colors.neonBlue, shadowOpacity: 0.9, shadowRadius: 12,
  },
});