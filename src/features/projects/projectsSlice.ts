import {
  createEntityAdapter,
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";
import type { Project } from "./types";
import { seedProjects } from "./seedProjects";
import type { RootState } from "../../app/store";
import type { ProjectFormValues } from "./ProjectForm";

const projectAdapter = createEntityAdapter<Project>();

const initialState = projectAdapter.setAll(
  projectAdapter.getInitialState(),
  seedProjects,
);

const projectsSlice = createSlice({
  name: "projects",
  initialState,
  reducers: {
    addProject: (
      state,
      action: PayloadAction<{ userId: string } & ProjectFormValues>,
    ) => {
      const newProject: Project = {
        id: Date.now().toString(),
        createdAt: new Date().toISOString(),
        createdBy: action.payload.userId,
        name: action.payload.name,
        description: action.payload.description,
        deadline: action.payload.deadline,
      };
      projectAdapter.addOne(state, newProject);
    },
    editProject: (
      state,
      action: PayloadAction<{ id: string } & ProjectFormValues>,
    ) => {
      const { id, ...changes } = action.payload;
      projectAdapter.updateOne(state, {
        id,
        changes,
      });
    },
    deleteProject: (state, action: PayloadAction<string>) => {
      projectAdapter.removeOne(state, action.payload)
    }
  },
});

export const projectsReducer = projectsSlice.reducer;
export const { selectAll: selectAllProjects, selectById: selectProjectById } =
  projectAdapter.getSelectors((state: RootState) => state.projects);
export const { addProject, editProject, deleteProject } = projectsSlice.actions;
