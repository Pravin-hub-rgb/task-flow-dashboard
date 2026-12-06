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
export const { addActivityEntry } = activitySlice.actions;
