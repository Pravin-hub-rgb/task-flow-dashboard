import { configureStore } from "@reduxjs/toolkit";
import usersReducer, { addUser } from "../users/usersSlice";
import authReducer from "../auth/authSlice";
import { describe, expect, it } from "vitest";
import { login } from "./authThunk";

const makeStore = () =>
  configureStore({
    reducer: {
      users: usersReducer,
      auth: authReducer,
    },
  });

describe("login", () => {
  it("logs in with correct credentials", async () => {
    const store = makeStore();
    store.dispatch(login({ email: "raj@task.com", password: "raju1" }));
    expect(store.getState().auth.currentUserId).toBe("u1");
  });

  it("rejects a wrong password", () => {
    const store = makeStore();
    store.dispatch(login({ email: "raj@task.com", password: "wrong" }));
    expect(store.getState().auth.currentUserId).toBe(null);
  });

  it("rejects a wrong email", () => {
    const store = makeStore();
    store.dispatch(login({ email: "nobody@task.com", password: "wrong" }));
    expect(store.getState().auth.currentUserId).toBe(null);
  });

  it("rejects ", () => {
    const store = makeStore();
    store.dispatch(
      addUser({
        id: `test-${Date.now()}`,
        name: "demo",
        email: "demo@flow.com",
        password: "demou5",
        active: false,
        role: "employee",
      }),
    );
    store.dispatch(login({ email: "demo@flow.com", password: "demou5" }));
    expect(store.getState().auth.currentUserId).toBe(null);
  });
});
