import { useAppSelector, useAppDispatch } from "../../app/hooks";
import { addUser, selectAllUsers } from "./usersSlice";

export default function UsersPage() {
  const users = useAppSelector(selectAllUsers);
  const dispatch = useAppDispatch();

  return (
    <div>
      <ul>
        {users.map((user) => (
          <li key={user.id}>
            {user.name} - {user.role}
          </li>
        ))}
      </ul>

      <button className="border rounded-xl px-4"
        onClick={() => {
          dispatch(
            addUser({
              id: `test-${Date.now()}`,
              name: "Josh",
              email: "josh@flow.com",
              password: "joshu5",
              active: true,
              role: "employee",
            }),
          );
        }}
      >
        Add User
      </button>
      
    </div>
  );
}