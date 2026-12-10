import { it, expect, describe } from "vitest";
import { render, screen, fireEvent, within } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import authReducer, { setCurrentUser } from "../features/auth/authSlice";
import usersReducer from "../features/users/usersSlice";
import { themeReducer } from "../features/theme/themeSlice";
import ProtectedRoute from "../features/auth/ProtectedRoute";
import AppShell from "./AppShell";

function createTestStore(userId: string) {
  const store = configureStore({
    reducer: {
      auth: authReducer,
      users: usersReducer,
      theme: themeReducer,
    },
  });
  store.dispatch(setCurrentUser(userId));
  return store;
}

function renderShell(userId: string) {
  const store = createTestStore(userId);
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={["/dashboard"]}>
        <Routes>
          <Route element={<ProtectedRoute />}>
            <Route element={<AppShell />}>
              <Route path="/dashboard" element={<div>Dashboard page</div>} />
              <Route path="/my-board" element={<div>Board page</div>} />
            </Route>
          </Route>
          <Route path="/login" element={<div>Login Page</div>} />
        </Routes>
      </MemoryRouter>
    </Provider>,
  );
  return store;
}

describe("AppShell", () => {
  it("shows the logged-in user's name", () => {
    renderShell("u1");
    expect(screen.getByText("Raj")).toBeInTheDocument();
  });

  it("shows the Dashboard link for admin and hides My Board", () => {
    renderShell("u1");
    expect(
      screen.getByRole("link", { name: "Dashboard" }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "My Board" })).toBeNull();
  });

  it("shows the My Board link for employee and hides Dashboard", () => {
    renderShell("u2");
    expect(screen.getByRole("link", { name: "My Board" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Dashboard" })).toBeNull();
  });

  it("clears the session and sends the user to login on logout", async () => {
    const store = renderShell("u1");
    fireEvent.click(screen.getByRole("button", { name: "Logout" }));
    expect(store.getState().auth.currentUserId).toBeNull();
    expect(await screen.findByText("Login Page")).toBeInTheDocument();
  });

  it("opens the mobile menu with the toggle button", () => {
    renderShell("u2");
    const toggle = screen.getByRole("button", { name: "Toggle menu" });
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(toggle);
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    const mobileNav = screen.getByRole("navigation", { name: "Mobile" });
    expect(
      within(mobileNav).getByRole("link", { name: "My Board" }),
    ).toBeInTheDocument();
  });
});
