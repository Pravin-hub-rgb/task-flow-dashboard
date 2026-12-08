import { it, expect, describe } from "vitest";
import { configureStore } from "@reduxjs/toolkit";
import { tasksReducer } from "./tasksSlice";
import { projectsReducer } from "../projects/projectsSlice";
import usersReducer from "../users/usersSlice";
import {
  selectTaskProgress,
  selectAllProjectProgress,
  selectWorkloadPerUser,
} from "./dashboardSelectors";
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
    dueDate: "2099-01-01",
    createdAt: "2026-01-01",
    updatedAt: "2026-01-01",
    ...partial,
  };
}

function makeProject(partial: Partial<Project>): Project {
  return {
    id: "p1",
    name: "Project",
    description: "",
    deadline: "2099-01-01",
    createdAt: "2026-01-01",
    createdBy: "u1",
    ...partial,
  };
}

function storeWith(opts: { tasks: Task[]; projects: Project[] }) {
  return configureStore({
    reducer: {
      tasks: tasksReducer,
      projects: projectsReducer,
      users: usersReducer,
    },
    preloadedState: {
      tasks: {
        ids: opts.tasks.map((t) => t.id),
        entities: Object.fromEntries(opts.tasks.map((t) => [t.id, t])),
      },
      projects: {
        ids: opts.projects.map((p) => p.id),
        entities: Object.fromEntries(opts.projects.map((p) => [p.id, p])),
      },
    },
  }) as unknown as { getState: () => RootState };
}

const past = "2020-01-01";

describe("selectTaskProgress", () => {
  it("counts each status, total and overdue", () => {
    const store = storeWith({
      tasks: [
        makeTask({ id: "a", status: "todo" }),
        makeTask({ id: "b", status: "todo" }),
        makeTask({ id: "c", status: "in_progress" }),
        makeTask({ id: "d", status: "done" }),
        makeTask({ id: "e", status: "in_review", dueDate: past }),
      ],
      projects: [],
    });

    expect(selectTaskProgress(store.getState())).toEqual({
      todo: 2,
      in_progress: 1,
      in_review: 1,
      done: 1,
      overdue: 1,
      total: 5,
    });
  });

  it("never counts a done task as overdue", () => {
    const store = storeWith({
      tasks: [makeTask({ id: "a", status: "done", dueDate: past })],
      projects: [],
    });

    const m = selectTaskProgress(store.getState());
    expect(m.overdue).toBe(0);
    expect(m.done).toBe(1);
    expect(m.total).toBe(1);
  });

  it("returns all zeros when there are no tasks", () => {
    const store = storeWith({ tasks: [], projects: [] });

    expect(selectTaskProgress(store.getState())).toEqual({
      todo: 0,
      in_progress: 0,
      in_review: 0,
      done: 0,
      overdue: 0,
      total: 0,
    });
  });
});

describe("selectAllProjectProgress", () => {
  it("computes done, total and percentage per project", () => {
    const store = storeWith({
      tasks: [
        makeTask({ id: "a", projectId: "p1", status: "done" }),
        makeTask({ id: "b", projectId: "p1", status: "todo" }),
        makeTask({ id: "c", projectId: "p1", status: "in_progress" }),
        makeTask({ id: "d", projectId: "p2", status: "done" }),
      ],
      projects: [
        makeProject({ id: "p1", name: "Alpha", deadline: "2099-06-01" }),
        makeProject({ id: "p2", name: "Beta" }),
      ],
    });

    const rows = selectAllProjectProgress(store.getState());
    expect(rows).toEqual([
      {
        id: "p1",
        name: "Alpha",
        deadline: "2099-06-01",
        done: 1,
        total: 3,
        percentage: 33,
      },
      {
        id: "p2",
        name: "Beta",
        deadline: "2099-01-01",
        done: 1,
        total: 1,
        percentage: 100,
      },
    ]);
  });

  it("shows 0% for a project with no tasks", () => {
    const store = storeWith({
      tasks: [],
      projects: [makeProject({ id: "p1", name: "Empty" })],
    });

    const rows = selectAllProjectProgress(store.getState());
    expect(rows[0]).toMatchObject({ done: 0, total: 0, percentage: 0 });
  });
});

describe("selectWorkloadPerUser", () => {
  it("counts open tasks per employee, excludes done and unassigned", () => {
    const store = storeWith({
      tasks: [
        makeTask({ id: "a", assigneeId: "u2", status: "todo" }),
        makeTask({ id: "b", assigneeId: "u2", status: "in_progress" }),
        makeTask({ id: "c", assigneeId: "u2", status: "done" }),
        makeTask({ id: "d", assigneeId: "u3", status: "in_review" }),
        makeTask({ id: "e", assigneeId: null, status: "todo" }),
      ],
      projects: [],
    });

    const rows = selectWorkloadPerUser(store.getState());
    expect(rows).toEqual([
      { id: "u2", name: "Asha", openCount: 2 },
      { id: "u3", name: "Deep", openCount: 1 },
      { id: "u4", name: "Sunny", openCount: 0 },
    ]);
  });

  it("skips the admin and sorts by open count desc", () => {
    const store = storeWith({
      tasks: [
        makeTask({ id: "a", assigneeId: "u3", status: "todo" }),
        makeTask({ id: "b", assigneeId: "u3", status: "todo" }),
        makeTask({ id: "c", assigneeId: "u4", status: "todo" }),
      ],
      projects: [],
    });

    const rows = selectWorkloadPerUser(store.getState());
    expect(rows.map((r) => r.id)).toEqual(["u3", "u4", "u2"]);
    expect(rows.some((r) => r.id === "u1")).toBe(false);
  });

  it("returns employees with zero when there are no open tasks", () => {
    const store = storeWith({ tasks: [], projects: [] });

    const rows = selectWorkloadPerUser(store.getState());
    expect(rows).toEqual([
      { id: "u2", name: "Asha", openCount: 0 },
      { id: "u3", name: "Deep", openCount: 0 },
      { id: "u4", name: "Sunny", openCount: 0 },
    ]);
  });
});
