import { it, expect, describe } from "vitest";
import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../auth/authSlice";
import usersReducer from "../users/usersSlice";
import { tasksReducer } from "./tasksSlice";
import activityReducer from "../activity/activitySlice";
import { projectsReducer } from "../projects/projectsSlice";
import { moveTaskThunk } from "./moveTaskThunk";
import type { Task } from "./types";
import type { Project } from "../projects/types";
import type { RootState } from "../../app/store";

function makeTask(partial: Partial<Task>): Task {
  return {
    id: "t1",
    projectId: "p1",
    title: "Task",
    description: "",
    status: "todo",
    priority: "medium",
    assigneeId: "u2",
    dueDate: "2027-01-01",
    createdAt: "2026-01-01",
    updatedAt: "2026-01-01",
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

function createTestStore(opts: {
  tasks: Task[];
  currentUserId: string;
}) {
  const tasksState = {
    ids: opts.tasks.map((t) => t.id),
    entities: Object.fromEntries(opts.tasks.map((t) => [t.id, t])),
  };
  const projectsState = {
    ids: ["p1"],
    entities: { p1: makeProject("p1") },
  };

  return configureStore({
    reducer: {
      auth: authReducer,
      users: usersReducer,
      tasks: tasksReducer,
      activity: activityReducer,
      projects: projectsReducer,
    },
    preloadedState: {
      auth: { currentUserId: opts.currentUserId },
      tasks: tasksState,
      activity: { entries: [] },
      projects: projectsState,
    },
  });
}

describe("moveTaskThunk", () => {
  it("moves an employee's own task forward and logs a status_changed entry", async () => {
    const store = createTestStore({
      tasks: [makeTask({ id: "t1", status: "todo", assigneeId: "u2" })],
      currentUserId: "u2",
    });

    await store.dispatch(
      moveTaskThunk({ taskId: "t1", targetStatus: "in_progress" }) as unknown as {
        type: string;
      },
    );

    const state = store.getState() as RootState;
    expect(state.tasks.entities["t1"]?.status).toBe("in_progress");
    expect(state.activity.entries).toHaveLength(1);
    expect(state.activity.entries[0]).toMatchObject({
      taskId: "t1",
      type: "status_changed",
      updatedBy: "u2",
    });
    expect(state.activity.entries[0].detail).toContain("todo");
    expect(state.activity.entries[0].detail).toContain("in_progress");
  });

  it("refuses an employee move to done and changes nothing", async () => {
    const store = createTestStore({
      tasks: [makeTask({ id: "t1", status: "in_review", assigneeId: "u2" })],
      currentUserId: "u2",
    });

    const result = await store.dispatch(
      moveTaskThunk({ taskId: "t1", targetStatus: "done" }) as unknown as {
        type: string;
      },
    );

    const state = store.getState() as RootState;
    expect(state.tasks.entities["t1"]?.status).toBe("in_review");
    expect(state.activity.entries).toHaveLength(0);
    expect(result).toMatchObject({
      meta: { requestStatus: "rejected" },
      payload: "You don't have permission to move this task",
    });
  });

  it("lets the admin approve in_review → done", async () => {
    const store = createTestStore({
      tasks: [makeTask({ id: "t1", status: "in_review", assigneeId: "u2" })],
      currentUserId: "u1",
    });

    await store.dispatch(
      moveTaskThunk({ taskId: "t1", targetStatus: "done" }) as unknown as {
        type: string;
      },
    );

    const state = store.getState() as RootState;
    expect(state.tasks.entities["t1"]?.status).toBe("done");
    expect(state.activity.entries).toHaveLength(1);
    expect(state.activity.entries[0].updatedBy).toBe("u1");
  });
});
