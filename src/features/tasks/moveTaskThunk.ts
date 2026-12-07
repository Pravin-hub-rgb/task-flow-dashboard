import { createAsyncThunk } from "@reduxjs/toolkit";
import type { Status } from "./types";
import type { RootState } from "../../app/store";
import { selectCurrentUser } from "../auth/authSlice";
import { canMoveTask } from "../../utility/permissions";
import { editTask } from "./tasksSlice";
import { addActivityEntry } from "../activity/activitySlice";
import type { ActivityEntry } from "../activity/types";

export const moveTaskThunk = createAsyncThunk<
  void,
  { taskId: string; targetStatus: Status },
  { state: RootState }
>("tasks/moveTask", async ({ taskId, targetStatus }, thunkAPI) => {
  const state = thunkAPI.getState() as RootState;
  const currentUser = selectCurrentUser(state);
  const task = state.tasks.entities[taskId];
  if (!task || !currentUser || !canMoveTask(currentUser, task, targetStatus)) {
    return thunkAPI.rejectWithValue(
      "You don't have permission to move this task",
    );
  }
  const now = new Date().toISOString();
  thunkAPI.dispatch(
    editTask({ id: taskId, changes: { status: targetStatus } }),
  );
  const newActivity: ActivityEntry = {
    taskId: taskId,
    id: crypto.randomUUID(),
    updatedBy: currentUser.id,
    type: "status_changed",
    detail: `Status Changed: moved status ${task.status} to ${targetStatus}`,
    createdAt: now,
  };
  thunkAPI.dispatch(addActivityEntry(newActivity));
});
