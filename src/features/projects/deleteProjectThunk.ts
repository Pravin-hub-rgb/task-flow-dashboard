import { createAsyncThunk } from "@reduxjs/toolkit";
import type { RootState } from "../../app/store";
import { deleteProject } from "./projectsSlice";
import { removeTasksByProject } from "../tasks/tasksSlice";
import { removeActivityForTask } from "../activity/activitySlice";
import { removeCommentsForTask } from "../comments/commentsSlice";

export const deleteProjectThunk = createAsyncThunk<
  void,
  string,
  { state: RootState }
>("projects/deleteProject", async (projectId, thunkAPI) => {
  const state = thunkAPI.getState();
  const taskIds: string[] = [];
  for (const task of Object.values(state.tasks.entities)) {
    if (task && task.projectId === projectId) {
      taskIds.push(task.id);
    }
  }

  thunkAPI.dispatch(removeCommentsForTask(taskIds));
  thunkAPI.dispatch(removeActivityForTask(taskIds));
  thunkAPI.dispatch(removeTasksByProject(projectId));
  thunkAPI.dispatch(deleteProject(projectId));
});
