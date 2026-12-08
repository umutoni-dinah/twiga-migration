import { createSlice } from "@reduxjs/toolkit";

const uiSlice = createSlice({
  name: "ui",
  initialState: {
  theme: localStorage.getItem("twiga-theme") ?? "light",
},
  reducers: {
    themeToggled(state) {
      state.theme = state.theme === "dark" ? "light" : "dark";
    },
  },
});

export const { themeToggled } = uiSlice.actions;
export default uiSlice.reducer;