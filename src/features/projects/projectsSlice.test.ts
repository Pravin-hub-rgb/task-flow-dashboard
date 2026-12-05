import { it, expect, describe } from "vitest";
import { configureStore } from "@reduxjs/toolkit";
import {
  projectsReducer,
  addProject,
  editProject,
  deleteProject,
} from "./projectsSlice";
import { seedProjects } from "./seedProjects";

function createTestStore() {
  return configureStore({
    reducer: {
      projects: projectsReducer,
    },
  });
}

describe("projectsSlice", () => {
  it("addProject creates a project with createdBy and createdAt", () => {
    const store = createTestStore();
    store.dispatch(
      addProject({
        userId: "u1",
        name: "New Project",
        description: "A description",
        deadline: "2027-01-01",
      }),
    );

    const state = store.getState().projects;
    const added = Object.values(state.entities).find(
      (p) => p?.name === "New Project",
    );

    expect(added).toBeDefined();
    expect(added?.createdBy).toBe("u1");
    expect(added?.createdAt).toBeTruthy();
    expect(added?.deadline).toBe("2027-01-01");
    expect(Object.keys(state.entities).length).toBe(seedProjects.length + 1);
  });

  it("editProject updates name, description and deadline", () => {
    const store = createTestStore();
    const seedId = seedProjects[0].id;

    store.dispatch(
      editProject({
        id: seedId,
        name: "Renamed Alpha",
        description: "Updated description",
        deadline: "2027-06-15",
      }),
    );

    const updated = store.getState().projects.entities[seedId];
    expect(updated?.name).toBe("Renamed Alpha");
    expect(updated?.description).toBe("Updated description");
    expect(updated?.deadline).toBe("2027-06-15");
    expect(updated?.createdBy).toBe(seedProjects[0].createdBy);
  });

  it("deleteProject removes only the target project", () => {
    const store = createTestStore();
    const seedId = seedProjects[0].id;

    store.dispatch(deleteProject(seedId));

    const state = store.getState().projects;
    expect(state.entities[seedId]).toBeUndefined();
    expect(Object.keys(state.entities).length).toBe(seedProjects.length - 1);
    expect(state.entities[seedProjects[1].id]).toBeDefined();
  });
});
