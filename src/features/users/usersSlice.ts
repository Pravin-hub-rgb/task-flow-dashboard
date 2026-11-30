import { createEntityAdapter, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { type User } from "./types";
import { seedUsers } from "./seedUsers";
import type { RootState } from "../../app/store";

const usersAdapter = createEntityAdapter<User>();

export const initialState = usersAdapter.setAll(
  usersAdapter.getInitialState(),
  seedUsers,
);

const usersSlice = createSlice({
  name: "users",
  initialState,
  reducers: {
    addUser: (state, action:PayloadAction<User>)=> {
      usersAdapter.addOne(state, action.payload)
    }
  },
});

export default usersSlice.reducer;
export const {selectAll: selectAllUsers, selectById: selectUserById} = usersAdapter.getSelectors((state:RootState) => state.users);
export const { addUser } = usersSlice.actions;