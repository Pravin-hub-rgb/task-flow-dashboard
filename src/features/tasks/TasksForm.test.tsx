import { it, expect, describe, vi, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import authReducer from "../auth/authSlice";
import usersReducer from "../users/usersSlice";
import { tasksReducer } from "./tasksSlice";
import activityReducer from "../activity/activitySlice";
import TasksForm from "./TasksForm";
import { selectAllTasks } from "./tasksSlice";
import type { RootState } from "../../app/store";

function createTestStore() {
  return configureStore({
    reducer: {
      auth: authReducer,
      users: usersReducer,
      tasks: tasksReducer,
      activity: activityReducer,
    },
    preloadedState: {
      auth: { currentUserId: "u1" },
    },
  });
}

function renderForm(onClose = vi.fn()) {
  const store = createTestStore();
  render(
    <Provider store={store}>
      <TasksForm projectId="p1" onClose={onClose} />
    </Provider>,
  );
  return { store, onClose };
}

describe("TasksForm", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("creates a task without an assignee and logs a created entry", async () => {
    const onClose = vi.fn();
    const { store } = renderForm(onClose);

    fireEvent.change(screen.getByLabelText(/name/i), {
      target: { value: "Write unit tests" },
    });
    fireEvent.change(screen.getByLabelText(/description/i), {
      target: { value: "Cover task creation" },
    });
    fireEvent.change(screen.getByLabelText(/assignee/i), {
      target: { value: "" },
    });
    fireEvent.change(screen.getByLabelText(/priority/i), {
      target: { value: "high" },
    });
    fireEvent.change(screen.getByLabelText(/due date/i), {
      target: { value: "2027-06-01" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));

    await waitFor(() => expect(onClose).toHaveBeenCalled());

    const state = store.getState() as Partial<RootState>;
    const tasks = selectAllTasks(state as RootState);
    const created = tasks.find((t) => t.title === "Write unit tests");

    expect(created).toBeDefined();
    expect(created?.status).toBe("todo");
    expect(created?.priority).toBe("high");
    expect(created?.assigneeId).toBeNull();
    expect(created?.projectId).toBe("p1");
    expect(created?.dueDate).toBe("2027-06-01");

    const entries = state.activity?.entries ?? [];
    expect(entries).toHaveLength(1);
    expect(entries[0]?.type).toBe("created");
    expect(entries[0]?.taskId).toBe(created?.id);
    expect(entries[0]?.detail).toContain("Write unit tests");
    expect(entries[0]?.updatedBy).toBe("u1");
  });

  it("shows a message when title is empty", async () => {
    renderForm();
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));

    expect(await screen.findByText("Task name is required")).toBeInTheDocument();
  });
});
