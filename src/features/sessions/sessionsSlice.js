import { createSelector, createSlice } from "@reduxjs/toolkit";
import { timerStopped } from "../timer/timerSlice.js";
import { loggedOut } from "../auth/authSlice.js";
function loadSavedSessions() {
  try {
    return JSON.parse(localStorage.getItem("twiga"))?.sessions ?? [];
  } catch {
    return [];
  }
}
const initialState = loadSavedSessions();
const sessionsSlice = createSlice({
  name: "sessions",
    initialState,
  reducers: {},
  extraReducers(builder) {
    builder.addCase(timerStopped, (state, action) => {
      const { startedAt, stoppedAt, subjectId } = action.payload;
      if (!startedAt || !subjectId) return;

      state.push({
        id: `${startedAt}-${stoppedAt}`,
        subjectId,
        minutes: Math.max(1, Math.round((stoppedAt - startedAt) / 60000)),
        endedAt: new Date(stoppedAt).toISOString(),
      });
    });
    builder.addCase(loggedOut, () => initialState);
  },
});


const selectAllSessions = (state) => state.sessions;

export const selectMinutesPerSubjectThisWeek = createSelector(
  [selectAllSessions, (_state, today) => today],
  (sessions, today) => {
    const start = new Date(`${today}T00:00:00`);
    start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
    const weekStart = start.toISOString().slice(0, 10);

    return sessions.reduce((totals, session) => {
      const date = session.endedAt?.slice(0, 10);
      if (date && date >= weekStart && date <= today) {
        totals[session.subjectId] = (totals[session.subjectId] ?? 0) + session.minutes;
      }
      return totals;
    }, {});
  }
);

export default sessionsSlice.reducer;