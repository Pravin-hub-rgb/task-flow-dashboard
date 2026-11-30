import { createAsyncThunk } from "@reduxjs/toolkit";
import type { RootState } from "../../app/store";
import { selectAllUsers } from "../users/usersSlice";
import { setCurrentUser } from "./authSlice";

export const login = createAsyncThunk(
  "auth/login",
  async (
    { email, password }: { email: string; password: string },
    { getState, dispatch, rejectWithValue },
  ) => {
    const state = getState() as RootState;
    const users = selectAllUsers(state);
    const user = users.find(
      (u) => u.email.trim().toLowerCase() === email.trim().toLowerCase(),
    );
    if (!user) {
      return rejectWithValue("Invalid Email or Password");
    }
    if (user.password !== password)
      return rejectWithValue("Invalid Email or Password");
    if (!user.active)
      return rejectWithValue(
        "This account has been deactivated. Please contact your admin.",
      );
    dispatch(setCurrentUser(user.id));
  },
);
