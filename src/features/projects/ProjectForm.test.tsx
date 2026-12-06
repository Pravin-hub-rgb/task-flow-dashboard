import { it, expect, describe, vi, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import authReducer from "../auth/authSlice";
import usersReducer from "../users/usersSlice";
import { projectsReducer } from "./projectsSlice";
import ProjectForm from "./ProjectForm";
import type { Project } from "./types";

const existingProject: Project = {
  id: "seed-1",
  name: "Old Name",
  description: "Old description",
  deadline: "2027-01-01",
  createdAt: "2026-01-01",
  createdBy: "u1",
};

function createTestStore(withExistingProject = false) {
  const projectsState = withExistingProject
    ? { ids: ["seed-1"], entities: { "seed-1": existingProject } }
    : projectsReducer(undefined, { type: "test/init" });

  return configureStore({
    reducer: {
      auth: authReducer,
      users: usersReducer,
      projects: projectsReducer,
    },
    preloadedState: {
      auth: { currentUserId: "u1" },
      projects: projectsState,
    },
  });
}

function renderForm(onClose = vi.fn(), withExistingProject = false) {
  const store = createTestStore(withExistingProject);
  render(
    <Provider store={store}>
      <ProjectForm
        onClose={onClose}
        defaultValue={
          withExistingProject
            ? {
                name: existingProject.name,
                description: existingProject.description ?? "",
                deadline: existingProject.deadline,
              }
            : { name: "", deadline: "", description: "" }
        }
        project={withExistingProject ? existingProject : undefined}
      />
    </Provider>,
  );
  return { store, onClose };
}

describe("ProjectForm", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("shows a message under the name field when it is empty", async () => {
    renderForm();
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));

    expect(await screen.findByText("Project name is required")).toBeInTheDocument();
  });

  it("shows a message under the deadline field when it is empty", async () => {
    renderForm();
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));

    expect(await screen.findByText("Deadline is required")).toBeInTheDocument();
  });

  it("creates a project on valid submit", async () => {
    const onClose = vi.fn();
    const { store } = renderForm(onClose);

    fireEvent.change(screen.getByLabelText("Name:"), {
      target: { value: "QA Project" },
    });
    fireEvent.change(screen.getByLabelText("Description:"), {
      target: { value: "From the form test" },
    });
    fireEvent.change(screen.getByLabelText("Deadline:"), {
      target: { value: "2027-03-01" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));

    await waitFor(() => expect(onClose).toHaveBeenCalled());

    const created = Object.values(store.getState().projects.entities).find(
      (p) => p?.name === "QA Project",
    );
    expect(created).toBeDefined();
    expect(created?.description).toBe("From the form test");
    expect(created?.deadline).toBe("2027-03-01");
    expect(created?.createdBy).toBe("u1");
  });

  it("edits an existing project when project prop is given", async () => {
    const onClose = vi.fn();
    const { store } = renderForm(onClose, true);

    fireEvent.change(screen.getByLabelText("Name:"), {
      target: { value: "Edited Name" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));

    await waitFor(() => expect(onClose).toHaveBeenCalled());

    const edited = store.getState().projects.entities["seed-1"];
    expect(edited?.name).toBe("Edited Name");
    expect(edited?.createdBy).toBe("u1");
  });
});
