import { createAsyncThunk } from "@reduxjs/toolkit";
import type { RootState } from "../../app/store";
import { deleteTask } from "./tasksSlice";
import { removeActivityForTask } from "../activity/activitySlice";

export const deleteTaskThunk = createAsyncThunk<void, string, { state: RootState }>(
  "tasks/deleteTask",
  async (id: string, thunkAPI) => {
    thunkAPI.dispatch(removeActivityForTask(id));
    thunkAPI.dispatch(deleteTask(id));
  },
);
