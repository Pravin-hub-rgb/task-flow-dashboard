import { NavLink, Outlet } from "react-router-dom";
import { usePermissions } from "../features/auth/usePermissions";
import { useAppDispatch, useAppSelector } from "../app/hooks";
import { logout, selectCurrentUser } from "../features/auth/authSlice";
import { useState } from "react";
import { selectDarkMode, toggleTheme } from "../features/theme/themeSlice";
import { Moon, Sun } from "lucide-react";

export default function AppShell() {
  const { isAdmin, isEmployee } = usePermissions();
  const user = useAppSelector(selectCurrentUser);
  const dispatch = useAppDispatch();
  const [menuOpen, setMenuOpen] = useState(false);
  const isDarkMode = useAppSelector(selectDarkMode);
  return (
    <div>
      <header className="sticky top-0 left-0 z-50 w-full flex items-center justify-between bg-slate-200 p-1">
        <div className="flex gap-2 items-center">
          <NavLink
            className={({ isActive }) =>
              `px-3 py-2 rounded-md text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                isActive
                  ? "bg-slate-900 text-white"
                  : "text-slate-700 hover:bg-slate-100"
              }`
            }
            to="/"
          >
            Task Flow
          </NavLink>
          <nav aria-label="Main" className="hidden md:flex">
            {isAdmin && (
              <div>
                <NavLink
                  to="/dashboard"
                  className={({ isActive }) =>
                    `px-3 py-2 rounded-md text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                      isActive
                        ? "bg-slate-900 text-white"
                        : "text-slate-700 hover:bg-slate-100"
                    }`
                  }
                >
                  Dashboard
                </NavLink>
                <NavLink
                  to="/projects"
                  className={({ isActive }) =>
                    `px-3 py-2 rounded-md text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                      isActive
                        ? "bg-slate-900 text-white"
                        : "text-slate-700 hover:bg-slate-100"
                    }`
                  }
                >
                  Projects
                </NavLink>
                <NavLink
                  to="/team"
                  className={({ isActive }) =>
                    `px-3 py-2 rounded-md text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                      isActive
                        ? "bg-slate-900 text-white"
                        : "text-slate-700 hover:bg-slate-100"
                    }`
                  }
                >
                  Team
                </NavLink>
              </div>
            )}
            {isEmployee && (
              <NavLink
                to="/my-board"
                className={({ isActive }) =>
                  `px-3 py-2 rounded-md text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                    isActive
                      ? "bg-slate-900 text-white"
                      : "text-slate-700 hover:bg-slate-100"
                  }`
                }
              >
                My Board
              </NavLink>
            )}
          </nav>
        </div>
        <div className="flex items-center">
          <button
            type="button"
            aria-label="Toggle theme"
            className="cursor-pointer mr-3 inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-300 bg-white p-2 text-slate-700 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            onClick={() => dispatch(toggleTheme())}
          >
            {isDarkMode ? (
              <Sun className="h-5 w-5" />
            ) : (
              <Moon className="h-5 w-5" />
            )}
          </button>
          <span className="text-slate-700">{user?.name}</span>
          {user && (
            <button
              className="hidden md:block ml-4 cursor-pointer px-3 py-2 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              onClick={() => dispatch(logout())}
            >
              Logout
            </button>
          )}
          <button
            type="button"
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
            className="block md:hidden ml-3 inline-flex items-center justify-center rounded-md border border-slate-300 bg-white p-2 text-slate-700 hover:bg-slate-100 cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? (
              <svg
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            ) : (
              <svg
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            )}
          </button>
        </div>
      </header>
      {menuOpen && (
        <nav
          aria-label="Mobile"
          className="flex flex-col w-48 ml-auto m-1 md:hidden border rounded-md p-2 bg-slate-50 gap-1"
        >
          {isAdmin && (
            <div className="flex flex-col gap-1">
              <NavLink
                to="/dashboard"
                className={({ isActive }) =>
                  `px-3 py-2 rounded-md text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                    isActive
                      ? "bg-slate-900 text-white"
                      : "text-slate-700 hover:bg-slate-100"
                  }`
                }
              >
                Dashboard
              </NavLink>
              <NavLink
                to="/projects"
                className={({ isActive }) =>
                  `px-3 py-2 rounded-md text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                    isActive
                      ? "bg-slate-900 text-white"
                      : "text-slate-700 hover:bg-slate-100"
                  }`
                }
              >
                Projects
              </NavLink>
              <NavLink
                to="/team"
                className={({ isActive }) =>
                  `px-3 py-2 rounded-md text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                    isActive
                      ? "bg-slate-900 text-white"
                      : "text-slate-700 hover:bg-slate-100"
                  }`
                }
              >
                Team
              </NavLink>
            </div>
          )}
          {isEmployee && (
            <NavLink
              to="/my-board"
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `px-3 py-2 rounded-md text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                  isActive
                    ? "bg-slate-900 text-white"
                    : "text-slate-700 hover:bg-slate-100"
                }`
              }
            >
              My Board
            </NavLink>
          )}
          {user && (
            <button
              className="cursor-pointer px-3 py-2 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              onClick={() => {
                setMenuOpen(false);
                dispatch(logout());
              }}
            >
              Logout
            </button>
          )}
        </nav>
      )}
      <main>
        <Outlet />
      </main>
    </div>
  );
}
