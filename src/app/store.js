import { configureStore } from "@reduxjs/toolkit";
import uiReducer from "../features/ui/uiSlice.js";
import tasksReducer from "../features/tasks/tasksSlice.js";
import subjectsReducer from "../features/subjects/subjectsSlice.js";
import timerReducer from "../features/timer/timerSlice.js";
import sessionsReducer from "../features/sessions/sessionsSlice.js";
import authReducer from "../features/auth/authSlice.js";

const store = configureStore({
  reducer: {
    ui: uiReducer,
    tasks: tasksReducer,
    subjects: subjectsReducer,
    timer: timerReducer,
    sessions: sessionsReducer,
    auth: authReducer,
  },
});

export default store;
