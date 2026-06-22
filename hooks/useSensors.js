import { useState, useEffect } from 'react';
import { Gyroscope, Accelerometer } from 'expo-sensors';

export const useSensors = (enabled = true) => {
  const [gyroData, setGyroData] = useState({ x: 0, y: 0, z: 0 });
  const [accelData, setAccelData] = useState({ x: 0, y: 0, z: 0 });

  useEffect(() => {
    if (!enabled) return;

    Gyroscope.setUpdateInterval(16);
    const gyroSub = Gyroscope.addListener(setGyroData);

    Accelerometer.setUpdateInterval(16);
    const accelSub = Accelerometer.addListener(setAccelData);

    return () => {
      gyroSub.remove();
      accelSub.remove();
    };
  }, [enabled]);

  return { gyroData, accelData };
};