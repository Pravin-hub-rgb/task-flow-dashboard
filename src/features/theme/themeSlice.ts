import { createSlice } from "@reduxjs/toolkit";
import type { ThemeState } from "./types";
import type { RootState } from "../../app/store";

const initialState: ThemeState = {
  darkMode: true,
};

const themeSlice = createSlice({
  name: "theme",
  initialState,
  reducers: {
    toggleTheme: (state) => {
      state.darkMode = !state.darkMode;
    },
  },
});

export const themeReducer = themeSlice.reducer;
export const { toggleTheme } = themeSlice.actions;

export const selectDarkMode = (state: RootState) => state.theme.darkMode;