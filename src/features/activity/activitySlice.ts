import {
  createSelector,
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";
import type { ActivityEntry } from "./types";
import type { RootState } from "../../app/store";

interface ActivityState {
  entries: ActivityEntry[];
}

const initialState: ActivityState = {
  entries: [],
};

const activitySlice = createSlice({
  name: "activity",
  initialState,
  reducers: {
    addActivityEntry: (state, action: PayloadAction<ActivityEntry>) => {
      state.entries.push(action.payload);
    },
    removeActivityForTask: (state, action: PayloadAction<string | string[]>) => {
      const taskIds = Array.isArray(action.payload)
        ? action.payload
        : [action.payload];
      state.entries = state.entries.filter((a) => !taskIds.includes(a.taskId));
    },
  },
});

export const selectActivityByTaskId = createSelector(
  [(state: RootState) => state.activity.entries, (_, taskId: string) => taskId],
  (activities, taskId) => {
    const taskActivity = activities.filter((a) => a.taskId === taskId);
    return taskActivity;
  },
);

export default activitySlice.reducer;
export const { addActivityEntry, removeActivityForTask } = activitySlice.actions;
