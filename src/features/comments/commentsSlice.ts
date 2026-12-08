import {
  createEntityAdapter,
  createSelector,
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";
import { seedComments } from "./seedComments";
import type { RootState } from "../../app/store";
import type { Comment } from "./types";

const commentsAdapter = createEntityAdapter<Comment>();

const initialState = commentsAdapter.setAll(
  commentsAdapter.getInitialState(),
  seedComments,
);

const commentsSlice = createSlice({
  name: "comments",
  initialState,
  reducers: {
    addComment: (state, action: PayloadAction<Omit<Comment, "id">>) => {
      commentsAdapter.addOne(state, {
        ...action.payload,
        id: crypto.randomUUID(),
      });
    },
    removeCommentsForTask: (
      state,
      action: PayloadAction<string | string[]>,
    ) => {
      const taskIds = Array.isArray(action.payload)
        ? action.payload
        : [action.payload];
      const ids = state.ids.filter((id) => {
        const comment = state.entities[id];
        return comment && taskIds.includes(comment.taskId);
      });
      commentsAdapter.removeMany(state, ids);
    },
  },
});

export const commentsReducer = commentsSlice.reducer;
export const { addComment, removeCommentsForTask } = commentsSlice.actions;
export const { selectAll: selectAllComments } = commentsAdapter.getSelectors(
  (state: RootState) => state.comments,
);

export const selectCommentsByTaskId = createSelector(
  [selectAllComments, (_state: RootState, taskId: string) => taskId],
  (comments, taskId) =>
    comments
      .filter((c) => c.taskId === taskId)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
);
