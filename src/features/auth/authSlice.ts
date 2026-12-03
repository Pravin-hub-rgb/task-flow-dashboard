import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { RootState } from "../../app/store";
import { selectUserById } from "../users/usersSlice";

interface AuthState {
  currentUserId: string | null;
}

export const initialState: AuthState = { currentUserId: null };

export const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setCurrentUser: (state, action: PayloadAction<string>) => {
      state.currentUserId = action.payload;
    },
    logout: (state) => {
      state.currentUserId = null;
    },
  },
});

const selectCurrentUserId = (state: RootState) => {
  return state.auth.currentUserId;
};
export const selectCurrentUser = (state: RootState) => {
  const id = selectCurrentUserId(state);
  if (!id) return null;
  return selectUserById(state, id);
};

export const { setCurrentUser, logout } = authSlice.actions;
export default authSlice.reducer;
