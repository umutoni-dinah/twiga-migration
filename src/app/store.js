import { configureStore } from "@reduxjs/toolkit";
import uiReducer from "../features/ui/uiSlice.js";
import tasksReducer from "../features/tasks/tasksSlice.js";
import subjectsReducer from "../features/subjects/subjectsSlice.js";
const store = configureStore({
  reducer: {
    ui: uiReducer,
    tasks: tasksReducer,
    subjects: subjectsReducer,
  },
});

export default store;
