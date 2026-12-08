import { it, expect, describe, beforeEach, afterEach, vi } from "vitest";
import { render, screen, fireEvent, waitFor, cleanup } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { configureStore, type EntityState } from "@reduxjs/toolkit";
import authReducer from "../auth/authSlice";
import usersReducer from "../users/usersSlice";
import { tasksReducer } from "./tasksSlice";
import activityReducer from "../activity/activitySlice";
import { projectsReducer } from "../projects/projectsSlice";
import MyBoard from "./MyBoard";
import type { Task } from "./types";
import type { Project } from "../projects/types";
import type { RootState } from "../../app/store";

function makeTask(partial: Partial<Task>): Task {
  return {
    id: "t1",
    projectId: "p1",
    title: "Write tests",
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

function createTestStore(tasks: Task[]) {
  const tasksState: EntityState<Task, string> = {
    ids: tasks.map((t) => t.id),
    entities: Object.fromEntries(tasks.map((t) => [t.id, t])),
  };
  const projectsState: EntityState<Project, string> = {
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
      auth: { currentUserId: "u2" },
      tasks: tasksState,
      activity: { entries: [] },
      projects: projectsState,
    },
  });
}

function renderBoard(tasks: Task[]) {
  const store = createTestStore(tasks);
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={["/my-board"]}>
        <Routes>
          <Route path="/my-board" element={<MyBoard />} />
          <Route path="/tasks/:id" element={<div>Task Details</div>} />
        </Routes>
      </MemoryRouter>
    </Provider>,
  );
  return store;
}

type Rect = {
  x: number;
  y: number;
  width: number;
  height: number;
  top: number;
  left: number;
  right: number;
  bottom: number;
  toJSON: () => string;
};

function makeRect(left: number, top: number, width: number, height: number): Rect {
  return {
    x: left,
    y: top,
    width,
    height,
    top,
    left,
    right: left + width,
    bottom: top + height,
    toJSON: () => "",
  };
}

const columnRects: Record<string, Rect> = {
  "column-todo": makeRect(0, 0, 200, 400),
  "column-in_progress": makeRect(200, 0, 200, 400),
  "column-in_review": makeRect(400, 0, 200, 400),
  "column-done": makeRect(600, 0, 200, 400),
};

function installRectMocks() {
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(
    function (this: HTMLElement) {
      const testId = this.getAttribute("data-testid");
      if (testId && columnRects[testId]) return columnRects[testId];
      if (testId?.startsWith("task-card-")) return makeRect(10, 40, 180, 80);
      if (testId?.startsWith("task-link-")) return makeRect(10, 40, 180, 80);
      return makeRect(0, 0, 0, 0);
    },
  );
  Element.prototype.setPointerCapture = vi.fn();
  Element.prototype.releasePointerCapture = vi.fn();
  Element.prototype.hasPointerCapture = vi.fn(() => false);
}

function dragBetween(
  card: HTMLElement,
  from: { x: number; y: number },
  to: { x: number; y: number },
) {
  fireEvent.pointerDown(card, {
    pointerId: 1,
    isPrimary: true,
    button: 0,
    clientX: from.x,
    clientY: from.y,
  });
  fireEvent.pointerMove(card, {
    pointerId: 1,
    isPrimary: true,
    clientX: from.x + 20,
    clientY: from.y,
  });
  fireEvent.pointerMove(document, {
    pointerId: 1,
    isPrimary: true,
    clientX: to.x,
    clientY: to.y,
  });
  fireEvent.pointerUp(document, {
    pointerId: 1,
    isPrimary: true,
    clientX: to.x,
    clientY: to.y,
  });
}

describe("MyBoard drag and drop", () => {
  beforeEach(() => {
    installRectMocks();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("moves a card when dragged to the next column", async () => {
    const store = renderBoard([
      makeTask({ id: "t1", status: "todo", assigneeId: "u2" }),
    ]);

    const card = screen.getByTestId("task-card-t1");
    expect(screen.getByTestId("column-todo")).toContainElement(card);

    dragBetween(card, { x: 20, y: 60 }, { x: 300, y: 60 });

    await waitFor(() => {
      const state = store.getState() as RootState;
      expect(state.tasks.entities["t1"]?.status).toBe("in_progress");
    });

    await waitFor(() => {
      expect(
        screen.getByTestId("column-in_progress"),
      ).toContainElement(screen.getByTestId("task-card-t1"));
    });
  });

  it("shows the refuse message when an employee drags to done", async () => {
    const store = renderBoard([
      makeTask({ id: "t1", status: "in_review", assigneeId: "u2" }),
    ]);

    const card = screen.getByTestId("task-card-t1");
    dragBetween(card, { x: 420, y: 60 }, { x: 700, y: 60 });

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(
        "You don't have permission to move this task",
      );
    });

    const state = store.getState() as RootState;
    expect(state.tasks.entities["t1"]?.status).toBe("in_review");
  });

  it("keeps the Move to menu and task link working", async () => {
    renderBoard([
      makeTask({ id: "t1", status: "todo", assigneeId: "u2" }),
    ]);

    const menuBtn = screen.getByRole("button", { name: "Move to" });
    fireEvent.click(menuBtn);
    expect(await screen.findByRole("menu")).toBeInTheDocument();
    expect(
      screen.getByRole("menuitem", { name: "Move to In Progress" }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByTestId("task-link-t1"));
    expect(await screen.findByText("Task Details")).toBeInTheDocument();
  });
});

describe("MyBoard filters", () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("filters by search text and shows the empty message", async () => {
    renderBoard([
      makeTask({ id: "t1", title: "Hero section", assigneeId: "u2" }),
      makeTask({ id: "t2", title: "Login page", assigneeId: "u2" }),
    ]);

    expect(screen.getByTestId("task-card-t1")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/search/i), {
      target: { value: "hero" },
    });
    expect(screen.getByTestId("task-card-t1")).toBeInTheDocument();
    expect(screen.queryByTestId("task-card-t2")).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/search/i), {
      target: { value: "zzz" },
    });
    expect(await screen.findByText("No tasks found")).toBeInTheDocument();
    expect(screen.queryByTestId("task-card-t1")).not.toBeInTheDocument();
  });

  it("filters by priority and has no assignee control for employees", () => {
    renderBoard([
      makeTask({ id: "t1", title: "Urgent", priority: "high", assigneeId: "u2" }),
      makeTask({ id: "t2", title: "Calm", priority: "low", assigneeId: "u2" }),
    ]);

    expect(screen.queryByLabelText(/assignee/i)).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/priority/i), {
      target: { value: "high" },
    });
    expect(screen.getByTestId("task-card-t1")).toBeInTheDocument();
    expect(screen.queryByTestId("task-card-t2")).not.toBeInTheDocument();
  });

  it("clear filters restores every card", () => {
    renderBoard([
      makeTask({ id: "t1", title: "Hero section", assigneeId: "u2" }),
      makeTask({ id: "t2", title: "Login page", assigneeId: "u2" }),
    ]);

    fireEvent.change(screen.getByLabelText(/search/i), {
      target: { value: "hero" },
    });
    expect(screen.queryByTestId("task-card-t2")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(screen.getByTestId("task-card-t2")).toBeInTheDocument();
  });
});
