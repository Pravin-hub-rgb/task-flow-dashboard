import {
  createEntityAdapter,
  createSelector,
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";
import type { Task, TaskFilter } from "./types";
import { seedTasks } from "./seedTasks";
import type { RootState } from "../../app/store";

const taskAdapter = createEntityAdapter<Task>();

const initialState = taskAdapter.setAll(
  taskAdapter.getInitialState(),
  seedTasks,
);

const tasksSlice = createSlice({
  name: "tasks",
  initialState,
  reducers: {
    addTask: (state, action: PayloadAction<Task>) => {
      taskAdapter.addOne(state, action.payload);
    },
    editTask: (
      state,
      action: PayloadAction<{ id: string; changes: Partial<Task> }>,
    ) => {
      const { id, changes } = action.payload;
      const updatedChanges = {
        ...changes,
        updatedAt: new Date().toISOString(),
      };
      taskAdapter.updateOne(state, { id, changes: updatedChanges });
    },
    deleteTask: (state, action: PayloadAction<string>) => {
      taskAdapter.removeOne(state, action.payload);
    },
    removeTasksByProject: (state, action: PayloadAction<string>) => {
      const ids = state.ids.filter((id) => {
        const task = state.entities[id];
        return task?.projectId === action.payload;
      });
      taskAdapter.removeMany(state, ids);
    },
  },
});

export const tasksReducer = tasksSlice.reducer;
export const { addTask, editTask, deleteTask, removeTasksByProject } =
  tasksSlice.actions;

export const { selectAll: selectAllTasks, selectById: selectTaskById } =
  taskAdapter.getSelectors((state: RootState) => state.tasks);

export const selectTaskByAssignee = createSelector(
  [selectAllTasks, (_state: RootState, assigneeId: string) => assigneeId],
  (tasks, assigneeId) => {
    return tasks.filter((t) => t.assigneeId === assigneeId);
  },
);

export const selectTaskByProject = createSelector(
  [selectAllTasks, (_state: RootState, projectId: string) => projectId],
  (tasks, projectId) => {
    return tasks.filter((task) => task.projectId === projectId);
  },
);

export const selectProjectProgress = createSelector(
  [selectAllTasks, (_state: RootState, projectId: string) => projectId],
  (tasks, projectId) => {
    const projectTasks = tasks.filter((task) => task.projectId === projectId);
    const doneTasks = projectTasks.filter((task) => task.status === "done");
    if (projectTasks.length === 0) return { done: 0, total: 0 };
    return { done: doneTasks.length, total: projectTasks.length };
  },
);

export const selectTasksOverdue = createSelector([selectAllTasks], (tasks) => {
  const overdueTasks = tasks.filter(
    (t) =>
      t.status !== "done" &&
      t.dueDate &&
      new Date(t.dueDate).getTime() < Date.now(),
  );
  const overdueTasksObj = overdueTasks.reduce<Record<string, Task>>(
    (acc, t) => {
      acc[t.id] = t;
      return acc;
    },
    {},
  );
  return overdueTasksObj;
});

export const selectFilteredTasks = createSelector(
  [
    selectAllTasks,
    (_state: RootState, filters: TaskFilter) => filters.search,
    (_state: RootState, filters: TaskFilter) => filters.priority,
    (_state: RootState, filters: TaskFilter) => filters.assigneeId,
    (_state: RootState, filters: TaskFilter) => filters.projectId,
  ],
  (tasks, search, priority, assigneeId, projectId) => {
    const query = search.trim().toLowerCase();
    return tasks.filter((task) => {
      if (projectId && task.projectId !== projectId) return false;
      if (assigneeId && task.assigneeId !== assigneeId) return false;
      if (priority && task.priority !== priority) return false;
      if (
        query &&
        !task.title.toLowerCase().includes(query) &&
        !task.description.toLowerCase().includes(query)
      ) {
        return false;
      }
      return true;
    });
  },
);
