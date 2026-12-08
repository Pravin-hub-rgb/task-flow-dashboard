import { createSelector } from "@reduxjs/toolkit";
import { selectAllTasks, selectTasksOverdue } from "./tasksSlice";
import { selectAllProjects } from "../projects/projectsSlice";
import { selectAllUsers } from "../users/usersSlice";

interface TaskMetrics {
  todo: number;
  in_progress: number;
  in_review: number;
  done: number;
  overdue: number;
  total: number;
}

export const selectTaskProgress = createSelector(
  [selectAllTasks, selectTasksOverdue],
  (tasks, overdue) => {
    const initialCount: TaskMetrics = {
      todo: 0,
      in_progress: 0,
      in_review: 0,
      done: 0,
      overdue: 0,
      total: 0,
    };
    tasks.reduce((acc, task) => {
      acc[task.status]++;
      return acc;
    }, initialCount);
    initialCount.overdue = Object.keys(overdue).length;
    initialCount.total = tasks.length;
    return initialCount;
  },
);

export const selectAllProjectProgress = createSelector(
  [selectAllProjects, selectAllTasks],
  (projects, tasks) => {
    return projects.map((p) => {
      const projectTasks = tasks.filter((t) => t.projectId === p.id);
      const doneTasks = projectTasks.filter((t) => t.status === "done");
      const total = projectTasks.length;
      const done = doneTasks.length;
      const percentage = total === 0 ? 0 : Math.round((done / total) * 100);

      return {
        id: p.id,
        name: p.name,
        deadline: p.deadline,
        done,
        total,
        percentage,
      };
    });
  },
);

export interface WorkloadRow {
  id: string;
  name: string;
  openCount: number;
}

export const selectWorkloadPerUser = createSelector(
  [selectAllTasks, selectAllUsers],
  (tasks, users) => {
    const openByUser = new Map<string, number>();
    for (const task of tasks) {
      if (task.status === "done" || !task.assigneeId) continue;
      openByUser.set(task.assigneeId, (openByUser.get(task.assigneeId) ?? 0) + 1);
    }

    return users
      .filter((u) => u.role === "employee")
      .map((u) => ({
        id: u.id,
        name: u.name,
        openCount: openByUser.get(u.id) ?? 0,
      }))
      .sort((a, b) => b.openCount - a.openCount);
  },
);