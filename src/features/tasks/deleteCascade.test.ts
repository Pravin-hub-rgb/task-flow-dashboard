import { it, expect, describe } from "vitest";
import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../auth/authSlice";
import usersReducer from "../users/usersSlice";
import {
  tasksReducer,
  selectAllTasks,
  deleteTask,
  removeTasksByProject,
} from "./tasksSlice";
import activityReducer, {
  addActivityEntry,
  removeActivityForTask,
} from "../activity/activitySlice";
import { projectsReducer } from "../projects/projectsSlice";
import { commentsReducer, removeCommentsForTask } from "../comments/commentsSlice";
import { deleteTaskThunk } from "./deleteTaskThunk";
import { deleteProjectThunk } from "../projects/deleteProjectThunk";
import type { ActivityEntry } from "../activity/types";
import type { Task } from "./types";
import type { Project } from "../projects/types";
import type { Comment } from "../comments/types";
import type { RootState } from "../../app/store";

function makeTask(partial: Partial<Task>): Task {
  return {
    id: "t1",
    projectId: "p1",
    title: "Task",
    description: "",
    status: "todo",
    priority: "medium",
    assigneeId: null,
    dueDate: "2027-01-01",
    createdAt: "2026-01-01",
    updatedAt: "2026-01-01",
    ...partial,
  };
}

function makeActivity(partial: Partial<ActivityEntry>): ActivityEntry {
  return {
    id: "a1",
    taskId: "t1",
    updatedBy: "u1",
    type: "created",
    detail: "Created",
    createdAt: "2026-01-01",
    ...partial,
  };
}

function makeProject(id: string): Project {
  return {
    id,
    name: `Project ${id}`,
    description: "",
    deadline: "2027-01-01",
    createdAt: "2026-01-01",
    createdBy: "u1",
  };
}

function makeComment(partial: Partial<Comment>): Comment {
  return {
    id: "c1",
    taskId: "t1",
    createdBy: "u1",
    text: "A comment",
    createdAt: "2026-01-01",
    ...partial,
  };
}

function createTestStore(opts: {
  tasks: Task[];
  activity: ActivityEntry[];
  projectIds: string[];
  comments?: Comment[];
}) {
  const tasksState = {
    ids: opts.tasks.map((t) => t.id),
    entities: Object.fromEntries(opts.tasks.map((t) => [t.id, t])),
  };
  const projectsState = {
    ids: opts.projectIds,
    entities: Object.fromEntries(
      opts.projectIds.map((id) => [id, makeProject(id)]),
    ),
  };
  const comments = opts.comments ?? [];
  const commentsState = {
    ids: comments.map((c) => c.id),
    entities: Object.fromEntries(comments.map((c) => [c.id, c])),
  };

  return configureStore({
    reducer: {
      auth: authReducer,
      users: usersReducer,
      tasks: tasksReducer,
      activity: activityReducer,
      projects: projectsReducer,
      comments: commentsReducer,
    },
    preloadedState: {
      auth: { currentUserId: "u1" },
      tasks: tasksState,
      activity: { entries: opts.activity },
      projects: projectsState,
      comments: commentsState,
    },
  });
}

describe("deleteTaskThunk", () => {
  it("removes the task, its comments, and all of its activity entries", async () => {
    const store = createTestStore({
      tasks: [
        makeTask({ id: "t1", projectId: "p1" }),
        makeTask({ id: "t2", projectId: "p1" }),
      ],
      activity: [
        makeActivity({ id: "a1", taskId: "t1" }),
        makeActivity({ id: "a2", taskId: "t1", type: "edited" }),
        makeActivity({ id: "a3", taskId: "t2" }),
      ],
      comments: [
        makeComment({ id: "c1", taskId: "t1" }),
        makeComment({ id: "c2", taskId: "t1", text: "Second" }),
        makeComment({ id: "c3", taskId: "t2" }),
      ],
      projectIds: ["p1", "p2"],
    });

    await store.dispatch(deleteTaskThunk("t1") as unknown as { type: string });

    const state = store.getState() as RootState;
    expect(selectAllTasks(state).find((t) => t.id === "t1")).toBeUndefined();
    expect(state.tasks.entities["t2"]).toBeDefined();
    expect(state.activity.entries.map((a) => a.id)).toEqual(["a3"]);
    expect(
      Object.values(state.comments.entities)
        .filter((c) => c !== undefined)
        .map((c) => c.id),
    ).toEqual(["c3"]);
  });
});

describe("deleteProjectThunk", () => {
  it("removes the project, its tasks, their comments, and their activity — no orphans", async () => {
    const store = createTestStore({
      tasks: [
        makeTask({ id: "t1", projectId: "p1" }),
        makeTask({ id: "t2", projectId: "p1" }),
        makeTask({ id: "t3", projectId: "p2" }),
      ],
      activity: [
        makeActivity({ id: "a1", taskId: "t1" }),
        makeActivity({ id: "a2", taskId: "t2" }),
        makeActivity({ id: "a3", taskId: "t3" }),
      ],
      comments: [
        makeComment({ id: "c1", taskId: "t1" }),
        makeComment({ id: "c2", taskId: "t2" }),
        makeComment({ id: "c3", taskId: "t3" }),
      ],
      projectIds: ["p1", "p2"],
    });

    await store.dispatch(deleteProjectThunk("p1") as unknown as { type: string });

    const state = store.getState() as RootState;
    expect(state.projects.entities["p1"]).toBeUndefined();
    expect(state.projects.entities["p2"]).toBeDefined();
    expect(state.tasks.entities["t1"]).toBeUndefined();
    expect(state.tasks.entities["t2"]).toBeUndefined();
    expect(state.tasks.entities["t3"]).toBeDefined();
    expect(state.activity.entries.map((a) => a.id)).toEqual(["a3"]);
    expect(
      Object.values(state.comments.entities)
        .filter((c) => c !== undefined)
        .map((c) => c.id),
    ).toEqual(["c3"]);
    expect(
      selectAllTasks(state).some((t) => t.projectId === "p1"),
    ).toBe(false);
  });
});

describe("slice actions used by the thunks", () => {
  it("deleteTask removes only the target task", () => {
    const store = createTestStore({
      tasks: [makeTask({ id: "t1" }), makeTask({ id: "t2" })],
      activity: [],
      projectIds: ["p1"],
    });
    store.dispatch(deleteTask("t1"));
    expect(store.getState().tasks.entities["t1"]).toBeUndefined();
    expect(store.getState().tasks.entities["t2"]).toBeDefined();
  });

  it("removeTasksByProject removes every task for that project", () => {
    const store = createTestStore({
      tasks: [
        makeTask({ id: "t1", projectId: "p1" }),
        makeTask({ id: "t2", projectId: "p1" }),
        makeTask({ id: "t3", projectId: "p2" }),
      ],
      activity: [],
      projectIds: ["p1", "p2"],
    });
    store.dispatch(removeTasksByProject("p1"));
    const remaining = selectAllTasks(store.getState() as RootState);
    expect(remaining.map((t) => t.id)).toEqual(["t3"]);
  });

  it("removeActivityForTask accepts a single task id", () => {
    const store = createTestStore({
      tasks: [],
      activity: [
        makeActivity({ id: "a1", taskId: "t1" }),
        makeActivity({ id: "a2", taskId: "t2" }),
      ],
      projectIds: [],
    });
    store.dispatch(removeActivityForTask("t1"));
    expect(store.getState().activity.entries.map((a) => a.id)).toEqual(["a2"]);
  });

  it("removeActivityForTask accepts an array of task ids", () => {
    const store = createTestStore({
      tasks: [],
      activity: [
        makeActivity({ id: "a1", taskId: "t1" }),
        makeActivity({ id: "a2", taskId: "t2" }),
        makeActivity({ id: "a3", taskId: "t3" }),
      ],
      projectIds: [],
    });
    store.dispatch(removeActivityForTask(["t1", "t2"]));
    expect(store.getState().activity.entries.map((a) => a.id)).toEqual(["a3"]);
  });

  it("addActivityEntry adds one entry", () => {
    const store = createTestStore({
      tasks: [],
      activity: [],
      projectIds: [],
    });
    store.dispatch(addActivityEntry(makeActivity({ id: "a1", taskId: "t1" })));
    expect(store.getState().activity.entries).toHaveLength(1);
  });

  it("removeCommentsForTask accepts a single task id", () => {
    const store = createTestStore({
      tasks: [],
      activity: [],
      projectIds: [],
      comments: [
        makeComment({ id: "c1", taskId: "t1" }),
        makeComment({ id: "c2", taskId: "t2" }),
      ],
    });
    store.dispatch(removeCommentsForTask("t1"));
    expect(Object.keys(store.getState().comments.entities)).toEqual(["c2"]);
  });

  it("removeCommentsForTask accepts an array of task ids", () => {
    const store = createTestStore({
      tasks: [],
      activity: [],
      projectIds: [],
      comments: [
        makeComment({ id: "c1", taskId: "t1" }),
        makeComment({ id: "c2", taskId: "t2" }),
        makeComment({ id: "c3", taskId: "t3" }),
      ],
    });
    store.dispatch(removeCommentsForTask(["t1", "t2"]));
    expect(Object.keys(store.getState().comments.entities)).toEqual(["c3"]);
  });
});
