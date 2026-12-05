import { it, expect, describe } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { configureStore, type EntityState } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import authReducer from "../auth/authSlice";
import usersReducer from "../users/usersSlice";
import { projectsReducer } from "./projectsSlice";
import { tasksReducer } from "../tasks/tasksSlice";
import ProtectedRoute from "../auth/ProtectedRoute";
import RoleRoute from "../auth/RoleRoute";
import ProjectsPage from "./ProjectsPage";
import type { Project } from "./types";

function createTestStore(userId: string, emptyProjects: boolean) {
  const projectsState: EntityState<Project, string> = emptyProjects
    ? { ids: [], entities: {} }
    : projectsReducer(undefined, { type: "test/init" });

  return configureStore({
    reducer: {
      auth: authReducer,
      users: usersReducer,
      projects: projectsReducer,
      tasks: tasksReducer,
    },
    preloadedState: {
      auth: { currentUserId: userId },
      projects: projectsState,
    },
  });
}

function renderProjects(userId: string, emptyProjects = false) {
  const store = createTestStore(userId, emptyProjects);
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={["/projects"]}>
        <Routes>
          <Route element={<ProtectedRoute />}>
            <Route element={<RoleRoute requiredRole="admin" />}>
              <Route path="/projects" element={<ProjectsPage />} />
            </Route>
          </Route>
        </Routes>
      </MemoryRouter>
    </Provider>,
  );
  return store;
}

describe("ProjectsPage", () => {
  it("shows the seeded projects for an admin", () => {
    renderProjects("u1");
    expect(screen.getByText("Project Alpha")).toBeInTheDocument();
    expect(screen.getByText("Project Beta")).toBeInTheDocument();
  });

  it("shows a friendly empty state when there are no projects", () => {
    renderProjects("u1", true);
    expect(screen.getByText("No projects available")).toBeInTheDocument();
    expect(screen.queryByText("Project Alpha")).toBeNull();
  });

  it("refuses an employee with the Not Allowed page", async () => {
    renderProjects("u2");
    expect(await screen.findByText("Not Allowed.")).toBeInTheDocument();
    expect(screen.queryByText("Project Alpha")).toBeNull();
  });
});
