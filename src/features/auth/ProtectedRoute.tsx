import { Navigate, Outlet } from "react-router-dom";
import { useAppSelector } from "../../app/hooks";
import { selectCurrentUser } from "./authSlice";

export default function ProtectedRoute() {
  const user = useAppSelector(selectCurrentUser);
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
