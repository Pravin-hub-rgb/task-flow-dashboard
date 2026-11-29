import { it, expect, describe } from "vitest";
import { initialState, selectUserById } from "./usersSlice";
import type { RootState } from "../../app/store";

const state: RootState = {
  users: initialState,
};

describe("selectUserById", () => {
  it("returns the user for a known id", () => {
    expect(selectUserById(state, "u1").name)?.toBe("Raj");
  });

  it("returns undefined for an unknown id", () => {
    expect(selectUserById(state, "nope")).toBeUndefined();
  });
});
