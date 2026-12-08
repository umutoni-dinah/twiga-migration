import { configureStore } from "@reduxjs/toolkit";
import uiReducer from "../features/ui/uiSlice.js";
import tasksReducer from "../features/tasks/tasksSlice.js";
import subjectsReducer from "../features/subjects/subjectsSlice.js";
import timerReducer from "../features/timer/timerSlice.js";
import sessionsReducer from "../features/sessions/sessionsSlice.js";
import authReducer from "../features/auth/authSlice.js";

function loadPersistedState() {
  try {
    const saved = JSON.parse(localStorage.getItem("twiga"));
    if (!saved) return undefined;

    const persisted = {};
    for (const key of ["ui", "tasks", "subjects", "sessions"]) {
      if (saved[key] !== undefined) persisted[key] = saved[key];
    }
    return persisted;
  } catch {
    return undefined;
  }
}

const store = configureStore({
  reducer: {
    ui: uiReducer,
    tasks: tasksReducer,
    subjects: subjectsReducer,
    timer: timerReducer,
    sessions: sessionsReducer,
    auth: authReducer,
  },
  preloadedState: loadPersistedState(),
});

let saveTimeout;

store.subscribe(() => {
  clearTimeout(saveTimeout);
  saveTimeout = setTimeout(() => {
    const { tasks, subjects, sessions, ui } = store.getState();
    localStorage.setItem(
      "twiga",
      JSON.stringify({ tasks, subjects, sessions, ui })
    );
  }, 500);
});

export default store;