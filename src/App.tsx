import { Routes, Route } from "react-router-dom";
import { lazy, Suspense, useEffect } from "react";
import ProtectedRoute from "./features/auth/ProtectedRoute.tsx";
import RoleRoute from "./features/auth/RoleRoute.tsx";
import RoleRedirect from "./features/auth/RoleRedirect.tsx";
import Spinner from "./components/Spinner.tsx";
import AppShell from "./components/AppShell.tsx";
import { ErrorBoundary } from "./components/ErrorBoundary.tsx";
import ProjectPage from "./features/projects/ProjectsPage.tsx";
import ProjectDetail from "./features/projects/ProjectDetail.tsx";
import TaskDetails from "./features/tasks/TaskDetails.tsx";
import TeamManagementPage from "./features/users/TeamManagementPage.tsx";
import { useAppSelector } from "./app/hooks.ts";
import { selectDarkMode } from "./features/theme/themeSlice.ts";

const LoginPage = lazy(() => import("./features/auth/LoginPage.tsx"));
const NotFound = lazy(() => import("./components/NotFound.tsx"));
const DashboardPage = lazy(
  () => import("./features/dashboard/DashboardPage.tsx"),
);
const MyBoard = lazy(() => import("./features/tasks/MyBoard.tsx"));
const TeamMemberPage = lazy(
  () => import("./features/users/TeamMemberPage.tsx"),
);

export default function App() {
  const isDarkMode = useAppSelector(selectDarkMode);
  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDarkMode);
  }, [isDarkMode]);

  return (
    <Suspense fallback={<Spinner />}>
      <ErrorBoundary>
        <Routes>
          <Route element={<ProtectedRoute />}>
            <Route element={<AppShell />}>
              <Route path="/" element={<RoleRedirect />} />
              <Route element={<RoleRoute requiredRole="admin" />}>
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/projects" element={<ProjectPage />} />
                <Route path="/projects/:id" element={<ProjectDetail />} />
                <Route path="/team" element={<TeamManagementPage />} />
                <Route path="/team/:userId" element={<TeamMemberPage />} />
              </Route>
              <Route element={<RoleRoute requiredRole="employee" />}>
                <Route path="/my-board" element={<MyBoard />} />
              </Route>
              <Route path="/tasks/:id" element={<TaskDetails />} />
            </Route>
          </Route>
          <Route path="/login" element={<LoginPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </ErrorBoundary>
    </Suspense>
  );
}
