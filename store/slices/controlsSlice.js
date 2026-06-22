import { createSlice } from '@reduxjs/toolkit';

const controlsSlice = createSlice({
  name: 'controls',
  initialState: { gyroEnabled: false, joystickSensitivity: 1.0, gyroSensitivity: 1.0 },
  reducers: {
    toggleGyro: (state) => { state.gyroEnabled = !state.gyroEnabled; },
    setJoystickSensitivity: (state, action) => { state.joystickSensitivity = action.payload; },
    setGyroSensitivity: (state, action) => { state.gyroSensitivity = action.payload; },
  },
});

export const { toggleGyro, setJoystickSensitivity, setGyroSensitivity } = controlsSlice.actions;
export default controlsSlice.reducer;