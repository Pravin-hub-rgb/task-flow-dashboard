import { it, expect, describe } from "vitest";
import usersReducer, {
  initialState as userInitialState,
  selectUserById,
  setUserActive,
} from "./usersSlice";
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

describe("setUserActive", () => {
  it("deactivates a member without deleting them", () => {
    const next = usersReducer(
      userInitialState,
      setUserActive({ id: "u2", active: false }),
    );
    expect(next.entities["u2"]?.active).toBe(false);
    expect(next.ids).toContain("u2");
  });

  it("reactivates a deactivated member", () => {
    const deactivated = usersReducer(
      userInitialState,
      setUserActive({ id: "u3", active: false }),
    );
    const next = usersReducer(
      deactivated,
      setUserActive({ id: "u3", active: true }),
    );
    expect(next.entities["u3"]?.active).toBe(true);
  });
});