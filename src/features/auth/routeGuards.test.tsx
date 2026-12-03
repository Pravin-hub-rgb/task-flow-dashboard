import { it, expect, describe } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import authReducer, { setCurrentUser } from "./authSlice";
import usersReducer from "../users/usersSlice";
import ProtectedRoute from "./ProtectedRoute";
import RoleRoute from "./RoleRoute";
import RoleRedirect from "./RoleRedirect";

function createTestStore(userId: string | null) {
  const store = configureStore({
    reducer: {
      auth: authReducer,
      users: usersReducer,
    },
  });
  if (userId) {
    store.dispatch(setCurrentUser(userId));
  }
  return store;
}

describe("Route Guards", () => {
  it("redirects unauthenticated user to login from protected route", async () => {
    const store = createTestStore(null);
    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={["/dashboard"]}>
          <Routes>
            <Route element={<ProtectedRoute />}>
              <Route path="/dashboard" element={<div>Admin Dashboard</div>} />
            </Route>
            <Route path="/login" element={<div>Login Page</div>} />
          </Routes>
        </MemoryRouter>
      </Provider>,
    );

    expect(await screen.findByText("Login Page")).toBeInTheDocument();
  });

  it("shows Not Allowed page when employee tries to access admin route", async () => {
    const store = createTestStore("u2");
    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={["/dashboard"]}>
          <Routes>
            <Route element={<ProtectedRoute />}>
              <Route element={<RoleRoute requiredRole="admin" />}>
                <Route path="/dashboard" element={<div>Admin Dashboard</div>} />
              </Route>
            </Route>
          </Routes>
        </MemoryRouter>
      </Provider>,
    );

    expect(await screen.findByText(/Not Allowed/i)).toBeInTheDocument();
    expect(screen.queryByText("Admin Dashboard")).not.toBeInTheDocument();
  });

  it("redirects admin to /dashboard", () => {
    const store = createTestStore("u1");
    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={["/"]}>
          <Routes>
            <Route path="/" element={<RoleRedirect />} />
            <Route path="/dashboard" element={<div>Admin Dashboard</div>} />
            <Route path="/my-board" element={<div>Employee Board</div>} />
          </Routes>
        </MemoryRouter>
      </Provider>,
    );

    expect(screen.getByText("Admin Dashboard")).toBeInTheDocument();
  });

  it("redirects employee to /my-board", () => {
    const store = createTestStore("u2");
    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={["/"]}>
          <Routes>
            <Route path="/" element={<RoleRedirect />} />
            <Route path="/dashboard" element={<div>Admin Dashboard</div>} />
            <Route path="/my-board" element={<div>Employee Board</div>} />
          </Routes>
        </MemoryRouter>
      </Provider>,
    );

    expect(screen.getByText("Employee Board")).toBeInTheDocument();
  });
});
