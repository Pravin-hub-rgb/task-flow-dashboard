import { it, expect, describe } from "vitest";
import { initialState as userInitialState, selectUserById } from "./usersSlice";
import { initialState as authInitialState } from "../auth/authSlice";
import type { RootState } from "../../app/store";

const state = {
  users: userInitialState,
  auth: authInitialState,
  _persist: { version: -1, rehydrated: true },
} as unknown as RootState;

describe("selectUserById", () => {
  it("returns the user for a known id", () => {
    expect(selectUserById(state, "u1").name)?.toBe("Raj");
  });

  it("returns undefined for an unknown id", () => {
    expect(selectUserById(state, "nope")).toBeUndefined();
  });
});