import { useAppSelector } from "../../app/hooks";
import { selectCurrentUser } from "./authSlice";

export function usePermissions() {
  const user = useAppSelector(selectCurrentUser);
  return {
    role: user?.role ?? null,
    isAdmin: user?.role === "admin",
    isEmployee: user?.role === "employee",
  };
}
