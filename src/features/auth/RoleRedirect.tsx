import { Navigate } from "react-router-dom";
import { usePermissions } from "./usePermissions";

export default function RoleRedirect() {
  const { isAdmin, isEmployee } = usePermissions();
  if (isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }
  if (isEmployee) {
    return <Navigate to="/my-board" replace />;
  }
}
