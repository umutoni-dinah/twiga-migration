import { createSelector, createSlice, nanoid } from "@reduxjs/toolkit";
import { loggedOut } from "../auth/authSlice.js";

const initialState = [
  { id: "t1", title: "Revise algebra", subjectId: "math", done: false, dueDate: "2026-12-10" },
  { id: "t2", title: "Read chapter 4", subjectId: "biology", done: true, dueDate: "2026-12-07" },
  { id: "t3", title: "Practice essay plan", subjectId: "english", done: false, dueDate: "2026-12-12" },
];

const tasksSlice = createSlice({
  name: "tasks",
  initialState,
  reducers: {
    taskAdded: {
      reducer(state, action) {
        state.push(action.payload);
      },

      prepare(task) {
        return {
          payload: {
            ...task,
            id: nanoid(),
            createdAt: new Date().toISOString(),
          },
        };

      },
    },
    taskToggled(state, action) {
      const task = state.find((item) => item.id === action.payload);
      if (task) task.done = !task.done;
    },
    taskDeleted(state, action) {
      return state.filter((task) => task.id !== action.payload);
    },
  },
  extraReducers(builder) {
  builder.addCase(loggedOut, () => initialState);
},
});

export const { taskAdded, taskToggled, taskDeleted } = tasksSlice.actions;

const selectAllTasks = (state) => state.tasks;

export const selectTasksBySubject = (subjectId) =>
  createSelector([selectAllTasks], (tasks) =>
    tasks.filter((task) => task.subjectId === subjectId)
  );

export const selectCompletedCount = createSelector(
  [selectAllTasks],
  (tasks) => tasks.filter((task) => task.done).length
);

export const selectOverdueTasks = createSelector(
  [selectAllTasks, (_state, today) => today],
  (tasks, today) =>
    tasks.filter((task) => !task.done && task.dueDate < today)
);

export default tasksSlice.reducer;