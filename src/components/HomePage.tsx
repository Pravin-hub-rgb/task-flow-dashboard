import { useAppDispatch, useAppSelector } from "../app/hooks";
import { logout, selectCurrentUser } from "../features/auth/authSlice";

export default function HomePage() {
  const user = useAppSelector(selectCurrentUser);
  const dispatch = useAppDispatch();
  return (
    <div>
      Hello, {user?.name} ({user?.role})
      <button onClick={() => dispatch(logout())}>Logout</button>
    </div>
  );
}