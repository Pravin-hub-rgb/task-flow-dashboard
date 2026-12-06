import { it, expect, describe, vi, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import authReducer from "../auth/authSlice";
import usersReducer from "../users/usersSlice";
import { tasksReducer, selectAllTasks } from "./tasksSlice";
import activityReducer from "../activity/activitySlice";
import TasksForm from "./TasksForm";
import type { Priority, Task } from "./types";
import type { RootState } from "../../app/store";

const existingTask: Task = {
  id: "t1",
  projectId: "p1",
  title: "Original title",
  description: "Original description",
  status: "todo",
  priority: "medium",
  assigneeId: "u2",
  dueDate: "2027-01-01",
  createdAt: "2026-01-01",
  updatedAt: "2026-01-01",
};

function createTestStore(withTask?: Task) {
  const tasksState = withTask
    ? { ids: [withTask.id], entities: { [withTask.id]: withTask } }
    : tasksReducer(undefined, { type: "test/init" });

  return configureStore({
    reducer: {
      auth: authReducer,
      users: usersReducer,
      tasks: tasksReducer,
      activity: activityReducer,
    },
    preloadedState: {
      auth: { currentUserId: "u1" },
      tasks: tasksState,
    },
  });
}

function renderForm(onClose = vi.fn(), task?: Task) {
  const store = createTestStore(task);
  const values: {
    title: string;
    description: string;
    projectId: string;
    assigneeId: string;
    priority: Priority | "";
    dueDate: string;
  } = task
    ? {
        title: task.title,
        description: task.description,
        projectId: task.projectId,
        assigneeId: task.assigneeId ?? "",
        priority: task.priority,
        dueDate: task.dueDate,
      }
    : {
        title: "",
        description: "",
        projectId: "p1",
        assigneeId: "",
        priority: "",
        dueDate: "",
      };
  render(
    <Provider store={store}>
      <TasksForm
        projectId={task?.projectId ?? "p1"}
        onClose={onClose}
        defaultValue={values}
        task={task}
      />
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

    fireEvent.change(screen.getByLabelText(/title/i), {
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

  it("edits a task and logs an edited entry", async () => {
    const onClose = vi.fn();
    const { store } = renderForm(onClose, existingTask);

    fireEvent.change(screen.getByLabelText(/title/i), {
      target: { value: "Updated title" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));

    await waitFor(() => expect(onClose).toHaveBeenCalled());

    const state = store.getState() as Partial<RootState>;
    const tasks = selectAllTasks(state as RootState);
    const updated = tasks.find((t) => t.id === "t1");

    expect(updated?.title).toBe("Updated title");
    expect(updated?.status).toBe("todo");
    expect(updated?.assigneeId).toBe("u2");

    const entries = state.activity?.entries ?? [];
    expect(entries).toHaveLength(1);
    expect(entries[0]?.type).toBe("edited");
    expect(entries[0]?.taskId).toBe("t1");
    expect(entries[0]?.detail).toContain("Updated title");
    expect(entries[0]?.updatedBy).toBe("u1");
  });

  it("reassigns a task and logs a reassigned entry", async () => {
    const onClose = vi.fn();
    const { store } = renderForm(onClose, existingTask);

    fireEvent.change(screen.getByLabelText(/assignee/i), {
      target: { value: "u3" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));

    await waitFor(() => expect(onClose).toHaveBeenCalled());

    const state = store.getState() as Partial<RootState>;
    const tasks = selectAllTasks(state as RootState);
    const updated = tasks.find((t) => t.id === "t1");

    expect(updated?.assigneeId).toBe("u3");
    expect(updated?.title).toBe("Original title");

    const entries = state.activity?.entries ?? [];
    expect(entries).toHaveLength(1);
    expect(entries[0]?.type).toBe("reassigned");
    expect(entries[0]?.taskId).toBe("t1");
    expect(entries[0]?.detail).toContain("Asha");
    expect(entries[0]?.detail).toContain("Deep");
    expect(entries[0]?.updatedBy).toBe("u1");
  });
});
