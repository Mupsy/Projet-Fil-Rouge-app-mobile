import { createSlice } from '@reduxjs/toolkit';
import { DRONES } from '../../constants/drones';

const droneSlice = createSlice({
  name: 'drone',
  initialState: {
    selectedDrone: DRONES[0],
    position: { x: 0, y: 50, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    velocity: { x: 0, y: 0, z: 0 },
    battery: 100,
    health: 100,
  },
  reducers: {
    selectDrone: (state, action) => { state.selectedDrone = action.payload; },
    updatePosition: (state, action) => { state.position = action.payload; },
    updateRotation: (state, action) => { state.rotation = action.payload; },
    updateVelocity: (state, action) => { state.velocity = action.payload; },
    updateBattery: (state, action) => { state.battery = Math.max(0, Math.min(100, action.payload)); },
    updateHealth: (state, action) => { state.health = Math.max(0, Math.min(100, action.payload)); },
  },
});

export const { selectDrone, updatePosition, updateRotation, updateVelocity, updateBattery, updateHealth } = droneSlice.actions;
export default droneSlice.reducer;