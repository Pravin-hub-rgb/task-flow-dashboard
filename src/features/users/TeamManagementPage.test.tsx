import { it, expect, describe, afterEach } from "vitest";
import {
  render,
  screen,
  fireEvent,
  cleanup,
  within,
} from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore, type EntityState } from "@reduxjs/toolkit";
import usersReducer, { initialState as usersInitialState } from "./usersSlice";
import TeamManagementPage from "./TeamManagementPage";
import type { User } from "./types";

const inactiveUser: User = {
  id: "u5",
  name: "Old Tim",
  email: "old@task.com",
  password: "old1",
  role: "employee",
  active: false,
};

function createTestStore() {
  const usersState: EntityState<User, string> = {
    ...usersInitialState,
    ids: [...usersInitialState.ids, "u5"],
    entities: { ...usersInitialState.entities, u5: inactiveUser },
  };
  return configureStore({
    reducer: { users: usersReducer },
    preloadedState: { users: usersState },
  });
}

function renderPage() {
  const store = createTestStore();
  render(
    <Provider store={store}>
      <TeamManagementPage />
    </Provider>,
  );
  return store;
}

describe("TeamManagementPage", () => {
  afterEach(() => cleanup());

  it("lists employees with a clear active and deactivated mark", () => {
    renderPage();

    expect(screen.getByText("Asha")).toBeInTheDocument();
    expect(screen.getByText("Deep")).toBeInTheDocument();
    expect(screen.getByText("Sunny")).toBeInTheDocument();
    expect(screen.queryByText("Raj")).not.toBeInTheDocument();
    expect(screen.getAllByText("Active")).toHaveLength(3);
    expect(screen.getByText("Deactivated")).toBeInTheDocument();
  });

  it("deactivates a member and marks them in the list", () => {
    const store = renderPage();

    const ashaRow = screen.getByText("Asha").closest("li") as HTMLElement;
    fireEvent.click(within(ashaRow).getByRole("button", { name: "Deactivate" }));

    expect(within(ashaRow).getByText("Deactivated")).toBeInTheDocument();
    expect(store.getState().users.entities["u2"]?.active).toBe(false);
  });

  it("reactivates a deactivated member", () => {
    const store = renderPage();

    const timRow = screen.getByText("Old Tim").closest("li") as HTMLElement;
    fireEvent.click(within(timRow).getByRole("button", { name: "Reactivate" }));

    expect(within(timRow).getByText("Active")).toBeInTheDocument();
    expect(store.getState().users.entities["u5"]?.active).toBe(true);
  });

  it("adds a new member to the list", async () => {
    renderPage();

    fireEvent.change(screen.getByLabelText("Name"), {
      target: { value: "Mira" },
    });
    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "mira@task.com" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "mira1" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Add member" }));

    expect(await screen.findByText("Mira")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent(
      "Mira has been added to the team.",
    );
  });

  it("refuses a duplicate email with a clear message", async () => {
    renderPage();

    fireEvent.change(screen.getByLabelText("Name"), {
      target: { value: "Fake Asha" },
    });
    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "  ASHA@task.com " },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "pass1" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Add member" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "A member with this email already exists.",
    );
    expect(screen.queryByText("Fake Asha")).not.toBeInTheDocument();
  });
});
