import { createAsyncThunk } from "@reduxjs/toolkit";
import type { RootState } from "../../app/store";
import { addUser, selectAllUsers } from "./usersSlice";
import type { User } from "./types";

export interface NewMemberInput {
  name: string;
  email: string;
  password: string;
}

export const addTeamMemberThunk = createAsyncThunk(
  "users/addTeamMember",
  async (
    { name, email, password }: NewMemberInput,
    { getState, dispatch, rejectWithValue },
  ) => {
    const users = selectAllUsers(getState() as RootState);
    const normalizedEmail = email.trim().toLowerCase();
    const duplicate = users.some(
      (u) => u.email.trim().toLowerCase() === normalizedEmail,
    );
    if (duplicate) {
      return rejectWithValue("A member with this email already exists.");
    }
    const member: User = {
      id: crypto.randomUUID(),
      name: name.trim(),
      email: email.trim(),
      password,
      role: "employee",
      active: true,
    };
    dispatch(addUser(member));
    return member;
  },
);
