import { it, expect, describe } from "vitest";
import { render, screen } from "@testing-library/react";
import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import authReducer from "../auth/authSlice";
import usersReducer from "../users/usersSlice";
import { tasksReducer } from "./tasksSlice";
import activityReducer from "../activity/activitySlice";
import { commentsReducer } from "../comments/commentsSlice";
import TaskDetails from "./TaskDetails";
import type { Task } from "./types";

const task: Task = {
  id: "t1",
  projectId: "p1",
  title: "Hero Section",
  description: "Create a modern hero section",
  status: "todo",
  priority: "high",
  assigneeId: "u2",
  dueDate: "2027-01-01",
  createdAt: "2026-01-01",
  updatedAt: "2026-01-01",
};

function createTestStore() {
  return configureStore({
    reducer: {
      auth: authReducer,
      users: usersReducer,
      tasks: tasksReducer,
      activity: activityReducer,
      comments: commentsReducer,
    },
    preloadedState: {
      auth: { currentUserId: "u2" },
      tasks: { ids: ["t1"], entities: { t1: task } },
      activity: { entries: [] },
      comments: { ids: [], entities: {} },
    },
  });
}

function renderTaskDetails() {
  const store = createTestStore();
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={["/tasks/t1"]}>
        <Routes>
          <Route path="/tasks/:id" element={<TaskDetails />} />
        </Routes>
      </MemoryRouter>
    </Provider>,
  );
  return store;
}

describe("TaskDetails comments", () => {
  it("shows the empty state when there are no comments", async () => {
    renderTaskDetails();

    expect(
      await screen.findByText("No comments yet"),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Comments" }),
    ).toBeInTheDocument();
  });

  it("lists existing comments with author and text", async () => {
    const store = createTestStore();
    store.dispatch({
      type: "comments/addComment",
      payload: {
        taskId: "t1",
        createdBy: "u1",
        text: "Approved, ship it",
        createdAt: "2026-12-02T09:15:00.000Z",
      },
    });
    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={["/tasks/t1"]}>
          <Routes>
            <Route path="/tasks/:id" element={<TaskDetails />} />
          </Routes>
        </MemoryRouter>
      </Provider>,
    );

    expect(await screen.findByText("Approved, ship it")).toBeInTheDocument();
    expect(screen.getByText("Raj")).toBeInTheDocument();
  });
});
