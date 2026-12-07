import { it, expect, describe } from "vitest";
import { canSeeTask, canMoveTask } from "./permissions";
import type { Status, Task } from "../features/tasks/types";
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

const withStatus = (status: Status): Task => ({ ...task, status });

describe("canMoveTask", () => {
  it("employee can move own task forward one step (todo → in_progress)", () => {
    expect(canMoveTask(assignee, withStatus("todo"), "in_progress")).toBe(true);
  });

  it("employee can move own task back one step (in_progress → todo)", () => {
    expect(canMoveTask(assignee, withStatus("in_progress"), "todo")).toBe(true);
  });

  it("employee can move in_review back to in_progress", () => {
    expect(canMoveTask(assignee, withStatus("in_review"), "in_progress")).toBe(
      true,
    );
  });

  it("employee cannot skip steps (todo → in_review)", () => {
    expect(canMoveTask(assignee, withStatus("todo"), "in_review")).toBe(false);
  });

  it("employee cannot move to done", () => {
    expect(canMoveTask(assignee, withStatus("in_review"), "done")).toBe(false);
  });

  it("employee cannot move out of done", () => {
    expect(canMoveTask(assignee, withStatus("done"), "in_review")).toBe(false);
  });

  it("employee cannot move someone else's task", () => {
    expect(canMoveTask(otherEmployee, withStatus("todo"), "in_progress")).toBe(
      false,
    );
  });

  it("moving to the same status is never allowed", () => {
    expect(canMoveTask(assignee, withStatus("todo"), "todo")).toBe(false);
    expect(canMoveTask(admin, withStatus("done"), "done")).toBe(false);
  });

  it("admin can approve in_review → done", () => {
    expect(canMoveTask(admin, withStatus("in_review"), "done")).toBe(true);
  });

  it("admin can send done back", () => {
    expect(canMoveTask(admin, withStatus("done"), "in_progress")).toBe(true);
  });

  it("admin can skip steps (todo → done)", () => {
    expect(canMoveTask(admin, withStatus("todo"), "done")).toBe(true);
  });

  it("returns false with no user", () => {
    expect(canMoveTask(null, withStatus("todo"), "in_progress")).toBe(false);
    expect(canMoveTask(undefined, withStatus("todo"), "in_progress")).toBe(
      false,
    );
  });
});
