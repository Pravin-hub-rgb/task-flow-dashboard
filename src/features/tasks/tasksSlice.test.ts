import { it, expect, describe } from "vitest";
import { configureStore } from "@reduxjs/toolkit";
import {
  tasksReducer,
  selectTaskByProject,
  selectTaskByAssignee,
  selectProjectProgress,
  selectTasksOverdue,
  selectFilteredTasks,
} from "./tasksSlice";
import type { Task } from "./types";
import type { RootState } from "../../app/store";

function makeTask(partial: Partial<Task>): Task {
  return {
    id: "x",
    projectId: "1",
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

function storeWith(tasks: Task[]) {
  const store = configureStore({
    reducer: { tasks: tasksReducer },
    preloadedState: {
      tasks: {
        ids: tasks.map((t) => t.id),
        entities: Object.fromEntries(tasks.map((t) => [t.id, t])),
      },
    },
  });
  return store as unknown as { getState: () => RootState };
}

const past = "2020-01-01";
const future = "2099-01-01";

describe("selectTaskByProject", () => {
  it("returns only tasks for the given project", () => {
    const store = storeWith([
      makeTask({ id: "a", projectId: "1" }),
      makeTask({ id: "b", projectId: "2" }),
      makeTask({ id: "c", projectId: "1" }),
    ]);
    const result = selectTaskByProject(store.getState(), "1");
    expect(result.map((t) => t.id)).toEqual(["a", "c"]);
  });
});

describe("selectProjectProgress", () => {
  it("counts done tasks against total", () => {
    const store = storeWith([
      makeTask({ id: "a", status: "done" }),
      makeTask({ id: "b", status: "todo" }),
      makeTask({ id: "c", status: "in_progress" }),
    ]);
    expect(selectProjectProgress(store.getState(), "1")).toEqual({
      done: 1,
      total: 3,
    });
  });

  it("returns zero for a project with no tasks", () => {
    const store = storeWith([makeTask({ id: "a", projectId: "2" })]);
    expect(selectProjectProgress(store.getState(), "1")).toEqual({
      done: 0,
      total: 0,
    });
  });
});

describe("selectTasksOverdue", () => {
  it("marks past-due tasks that are not done as overdue", () => {
    const store = storeWith([
      makeTask({ id: "late", status: "in_progress", dueDate: past }),
      makeTask({ id: "review-late", status: "in_review", dueDate: past }),
      makeTask({ id: "ok", status: "todo", dueDate: future }),
    ]);
    const overdue = selectTasksOverdue(store.getState());
    expect(Object.keys(overdue).sort()).toEqual(["late", "review-late"]);
  });

  it("never marks a done task as overdue", () => {
    const store = storeWith([
      makeTask({ id: "finished", status: "done", dueDate: past }),
    ]);
    expect(selectTasksOverdue(store.getState())).toEqual({});
  });
});

describe("selectTaskByAssignee", () => {
  it("returns only tasks assigned to that user", () => {
    const store = storeWith([
      makeTask({ id: "a", assigneeId: "u2" }),
      makeTask({ id: "b", assigneeId: "u3" }),
      makeTask({ id: "c", assigneeId: "u2" }),
      makeTask({ id: "d", assigneeId: null }),
    ]);
    const result = selectTaskByAssignee(store.getState(), "u2");
    expect(result.map((t) => t.id)).toEqual(["a", "c"]);
  });

  it("returns empty for a user with no tasks", () => {
    const store = storeWith([
      makeTask({ id: "a", assigneeId: "u2" }),
    ]);
    expect(selectTaskByAssignee(store.getState(), "u9")).toEqual([]);
  });
});

describe("selectFilteredTasks", () => {
  const filters = { search: "", priority: "" as const, assigneeId: "" };

  it("combines text search, priority and assignee", () => {
    const store = storeWith([
      makeTask({
        id: "a",
        title: "Hero section",
        priority: "high",
        assigneeId: "u2",
      }),
      makeTask({
        id: "b",
        title: "Hero banner",
        priority: "low",
        assigneeId: "u2",
      }),
      makeTask({
        id: "c",
        title: "Hero footer",
        priority: "high",
        assigneeId: "u3",
      }),
    ]);

    const result = selectFilteredTasks(store.getState(), {
      ...filters,
      search: "hero",
      priority: "high",
      assigneeId: "u2",
    });
    expect(result.map((t) => t.id)).toEqual(["a"]);
  });

  it("matches text in the description too", () => {
    const store = storeWith([
      makeTask({ id: "a", title: "Footer", description: "hero links" }),
      makeTask({ id: "b", title: "Login", description: "sign in form" }),
    ]);

    const result = selectFilteredTasks(store.getState(), {
      ...filters,
      search: "hero",
    });
    expect(result.map((t) => t.id)).toEqual(["a"]);
  });

  it("scopes to a project and returns everything when filters are empty", () => {
    const store = storeWith([
      makeTask({ id: "a", projectId: "p1" }),
      makeTask({ id: "b", projectId: "p2" }),
      makeTask({ id: "c", projectId: "p1" }),
    ]);

    expect(
      selectFilteredTasks(store.getState(), filters).map((t) => t.id),
    ).toEqual(["a", "b", "c"]);
    expect(
      selectFilteredTasks(store.getState(), {
        ...filters,
        projectId: "p1",
      }).map((t) => t.id),
    ).toEqual(["a", "c"]);
  });

  it("returns an empty list when nothing matches", () => {
    const store = storeWith([makeTask({ id: "a", title: "Hero" })]);

    const result = selectFilteredTasks(store.getState(), {
      ...filters,
      search: "zzz",
    });
    expect(result).toEqual([]);
  });
});
