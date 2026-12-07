import { AllStatus, type Status, type Task } from "../features/tasks/types";
import type { User } from "../features/users/types";

export const canSeeTask = (
  currentUser: User | null | undefined,
  task: Task,
) => {
  if (!currentUser) return false;
  return currentUser.role === "admin" || currentUser.id === task.assigneeId;
};

export const canMoveTask = (
  user: User | null | undefined,
  task: Task,
  targetStatus: Status,
) => {
  if (!user) return false;
  if (targetStatus === task.status) return false;

  // Admin can move anywhere except the same column (approve Done, send back, skip)
  if (user.role === "admin") return true;

  // Employee: own task only, never Done (in or out), ±1 step only
  if (user.id !== task.assigneeId) return false;
  if (task.status === "done" || targetStatus === "done") return false;

  const from = AllStatus.indexOf(task.status);
  const to = AllStatus.indexOf(targetStatus);
  return Math.abs(to - from) === 1;
};
