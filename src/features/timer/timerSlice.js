import { createSlice } from "@reduxjs/toolkit";

const timerSlice = createSlice({
  name: "timer",
  initialState: { running: false, startedAt: null, subjectId: null },
  reducers: {
    timerStarted: {
      reducer(state, action) {
        state.running = true;
        state.startedAt = action.payload.startedAt;
        state.subjectId = action.payload.subjectId;
      },
      prepare(subjectId) {
        return {
          payload: { subjectId, startedAt: Date.now() },
        };
      },
    },
    timerStopped: {
      reducer() {
        return { running: false, startedAt: null, subjectId: null };
      },
      prepare({ startedAt, subjectId }) {
        return {
          payload: { startedAt, subjectId, stoppedAt: Date.now() },
        };
      },
    },
  },
});

export const { timerStarted, timerStopped } = timerSlice.actions;
export default timerSlice.reducer;