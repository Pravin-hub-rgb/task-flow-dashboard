import { Outlet } from "react-router-dom";
import { usePermissions } from "./usePermissions";
import NotAllowed from "../../components/NotAllowed";

export default function RoleRoute({ requiredRole }: { requiredRole?: string }) {
  const role = usePermissions();
  if (requiredRole && role.role !== requiredRole) {
    return <NotAllowed />;
  }
  return <Outlet />;
}
