import type { Task } from "../features/tasks/types";
import type { User } from "../features/users/types";

export const canSeeTask = (
  currentUser: User | null | undefined,
  task: Task,
) => {
  if (!currentUser) return false;
  return currentUser.role === "admin" || currentUser.id === task.assigneeId;
};
