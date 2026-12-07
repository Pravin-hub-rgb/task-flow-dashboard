import { it, expect, describe } from "vitest";
import { canSeeTask } from "./permissions";
import type { Task } from "../features/tasks/types";
import type { User } from "../features/users/types";

const task: Task = {
  id: "t1",
  projectId: "p1",
  title: "Task",
  description: "",
  status: "todo",
  priority: "medium",
  assigneeId: "u2",
  dueDate: "2027-01-01",
  createdAt: "2026-01-01",
  updatedAt: "2026-01-01",
};

const admin: User = {
  id: "u1",
  name: "Raj",
  email: "raj@task.com",
  password: "raju1",
  role: "admin",
  active: true,
};

const assignee: User = {
  id: "u2",
  name: "Asha",
  email: "asha@task.com",
  password: "asha1",
  role: "employee",
  active: true,
};

const otherEmployee: User = {
  id: "u3",
  name: "Deep",
  email: "deep@task.com",
  password: "deep1",
  role: "employee",
  active: true,
};

describe("canSeeTask", () => {
  it("admin can see any task", () => {
    expect(canSeeTask(admin, task)).toBe(true);
  });

  it("assignee can see their own task", () => {
    expect(canSeeTask(assignee, task)).toBe(true);
  });

  it("another employee cannot see someone else's task", () => {
    expect(canSeeTask(otherEmployee, task)).toBe(false);
  });

  it("returns false when there is no user", () => {
    expect(canSeeTask(null, task)).toBe(false);
    expect(canSeeTask(undefined, task)).toBe(false);
  });
});
