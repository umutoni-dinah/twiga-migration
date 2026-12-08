import { createSlice } from "@reduxjs/toolkit";

const subjectsSlice = createSlice({
  name: "subjects",
  initialState: [
    { id: "math", name: "Mathematics", color: "violet" },
    { id: "biology", name: "Biology", color: "emerald" },
    { id: "english", name: "English", color: "amber" },
  ],
  reducers: {
    subjectAdded(state, action) {
      state.push(action.payload);
    },
  },
});

export const { subjectAdded } = subjectsSlice.actions;
export const selectAllSubjects = (state) => state.subjects;
export default subjectsSlice.reducer;