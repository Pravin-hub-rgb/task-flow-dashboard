import { it, expect, describe } from "vitest";
import { configureStore } from "@reduxjs/toolkit";
import usersReducer, { initialState } from "./usersSlice";
import { addTeamMemberThunk } from "./addTeamMemberThunk";

function makeStore() {
  return configureStore({
    reducer: { users: usersReducer },
    preloadedState: { users: initialState },
  });
}

describe("addTeamMemberThunk", () => {
  it("adds an active employee with a generated id", async () => {
    const store = makeStore();

    const member = await store.dispatch(
      addTeamMemberThunk({
        name: "  Mira  ",
        email: "mira@task.com",
        password: "mira1",
      }),
    ).unwrap();

    expect(member.id).toBeTruthy();
    expect(member).toMatchObject({
      name: "Mira",
      email: "mira@task.com",
      role: "employee",
      active: true,
    });
    expect(store.getState().users.ids).toHaveLength(5);
  });

  it("refuses a duplicate email regardless of case and spaces", async () => {
    const store = makeStore();

    await expect(
      store.dispatch(
        addTeamMemberThunk({
          name: "Asha",
          email: "  ASHA@Task.com  ",
          password: "x1",
        }),
      ).unwrap(),
    ).rejects.toBe("A member with this email already exists.");
    expect(store.getState().users.ids).toHaveLength(4);
  });
});
