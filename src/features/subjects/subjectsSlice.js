import { createSlice } from "@reduxjs/toolkit";
import { loggedOut } from "../auth/authSlice.js";

const initialState = [
  { id: "math", name: "Mathematics", color: "violet" },
  { id: "biology", name: "Biology", color: "emerald" },
  { id: "english", name: "English", color: "amber" },
];

const subjectsSlice = createSlice({
  name: "subjects",
  initialState,
  reducers: {
    subjectAdded(state, action) {
      state.push(action.payload);
    },
  },
  extraReducers(builder) {
    builder.addCase(loggedOut, () => initialState);
  },
});

export const { subjectAdded } = subjectsSlice.actions;
export const selectAllSubjects = (state) => state.subjects;
export default subjectsSlice.reducer;