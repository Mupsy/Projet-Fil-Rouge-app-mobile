import { createSlice } from '@reduxjs/toolkit';

const gameSlice = createSlice({
  name: 'game',
  initialState: { isPlaying: false, otherPlayers: [], weather: 'SUNNY', windSpeed: 0, timeOfDay: 12 },
  reducers: {
    setGameState: (state, action) => ({ ...state, ...action.payload }),
    startGame: (state) => { state.isPlaying = true; },
    endGame: (state) => { state.isPlaying = false; },
    updateOtherPlayers: (state, action) => { state.otherPlayers = action.payload; },
  },
});

export const { setGameState, startGame, endGame, updateOtherPlayers } = gameSlice.actions;
export default gameSlice.reducer;