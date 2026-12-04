import { createEntityAdapter, createSlice } from "@reduxjs/toolkit";
import type { Project } from "./types";
import { seedProjects } from "./seedProjects";
import type { RootState } from "../../app/store";

const projectAdapter = createEntityAdapter<Project>();

const initialState = projectAdapter.setAll(
  projectAdapter.getInitialState(),
  seedProjects,
);

const projectSlice = createSlice({
  name: "projects",
  initialState,
  reducers: {},
});

export const projectsReducer = projectSlice.reducer;
export const { selectAll: selectAllProjects, selectById: selectProjectById } = projectAdapter.getSelectors(
  (state: RootState) => state.projects,
);
