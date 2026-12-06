import { createAsyncThunk } from "@reduxjs/toolkit";
import type { RootState } from "../../app/store";
import type { Task } from "./types";
import type { ActivityEntry } from "../activity/types";
import { addTask } from "./tasksSlice";
import { addActivityEntry } from "../activity/activitySlice";

export const createTask = createAsyncThunk<
  void,
  Omit<Task, "id" | "createdAt" | "updatedAt" | "status">,
  { state: RootState }
>("tasks/createTask", async (newTaskData: Omit<Task, "id" | "createdAt" | "updatedAt" | "status">, thunkAPI) => {
  const currentUser = thunkAPI.getState().auth?.currentUserId ?? "";
  const now = new Date().toISOString();
  const taskData: Task = {
    id: crypto.randomUUID(),
    createdAt: now,
    updatedAt: now,
    status: "todo",
    ...newTaskData,
  };
  const newActivity: ActivityEntry = {
    taskId: taskData.id,
    id: crypto.randomUUID(),
    updatedBy: currentUser,
    type: "created",
    detail: `Created task: ${taskData.title}`,
    createdAt: now,
  };
  thunkAPI.dispatch(addTask(taskData));
  thunkAPI.dispatch(addActivityEntry(newActivity));
});