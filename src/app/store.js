import { configureStore } from "@reduxjs/toolkit";

const store = configureStore({
  reducer: {
    ui: (state = { theme: "light" }) => state,
  },
});

export default store;