import { createAsyncThunk } from "@reduxjs/toolkit";
import type { RootState } from "../../app/store";
import type { Task } from "./types";
import { addActivityEntry } from "../activity/activitySlice";
import { editTask } from "./tasksSlice";

export const editTaskThunk = createAsyncThunk<
  void,
  Omit<Task, "createdAt" | "updatedAt" | "status">,
  { state: RootState }
>("tasks/editTask", async (payload, thunkAPI) => {
  const { id, ...updatedFields } = payload;
  const existingTask = thunkAPI.getState().tasks.entities[id];
  if (!existingTask) return;

  const currentUser = thunkAPI.getState().auth?.currentUserId ?? "";
  const now = new Date().toISOString();

  const assigneeChanged =
    existingTask.assigneeId !== updatedFields.assigneeId;
  const hasFieldChanges = Object.keys(updatedFields)
    .filter((key) => key !== "assigneeId")
    .some(
      (key) =>
        updatedFields[key as keyof typeof updatedFields] !==
        existingTask[key as keyof Task],
    );

  if (assigneeChanged) {
    const newAssignee = updatedFields.assigneeId
      ? thunkAPI.getState().users.entities[updatedFields.assigneeId]
      : undefined;
    const prevAssignee = existingTask.assigneeId
      ? thunkAPI.getState().users.entities[existingTask.assigneeId]
      : undefined;
    thunkAPI.dispatch(
      addActivityEntry({
        taskId: existingTask.id,
        id: crypto.randomUUID(),
        updatedBy: currentUser,
        type: "reassigned",
        detail: `Reassigned task: from ${prevAssignee?.name ?? "Unassigned"} to ${newAssignee?.name ?? "Unassigned"}`,
        createdAt: now,
      }),
    );
  }

  if (hasFieldChanges) {
    thunkAPI.dispatch(
      addActivityEntry({
        taskId: existingTask.id,
        id: crypto.randomUUID(),
        updatedBy: currentUser,
        type: "edited",
        detail: `Edited task: ${updatedFields.title}`,
        createdAt: now,
      }),
    );
  }

  if (assigneeChanged || hasFieldChanges) {
    thunkAPI.dispatch(
      editTask({ id: existingTask.id, changes: updatedFields }),
    );
  }
});
