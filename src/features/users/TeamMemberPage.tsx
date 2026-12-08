import { useParams } from "react-router-dom";
import { Link } from "react-router-dom";
import { useAppSelector } from "../../app/hooks";
import { selectUserById } from "./usersSlice";
import {
  selectTaskByAssignee,
  selectTasksOverdue,
} from "../tasks/tasksSlice";
import EmptyState from "../../components/EmptyState";
import { getDeadlineStyle } from "../../utility/dateUtilities";
import type { Status } from "../tasks/types";

const statusLabels: Record<Status, string> = {
  todo: "Todo",
  in_progress: "In Progress",
  in_review: "In Review",
  done: "Done",
};

const statusPill: Record<Status, string> = {
  todo: "bg-slate-100 text-slate-700",
  in_progress: "bg-blue-100 text-blue-700",
  in_review: "bg-amber-100 text-amber-700",
  done: "bg-emerald-100 text-emerald-700",
};

export default function TeamMemberPage() {
  const { userId } = useParams<{ userId: string }>();
  const user = useAppSelector((state) => selectUserById(state, userId || ""));
  const tasks = useAppSelector((state) =>
    selectTaskByAssignee(state, userId || ""),
  );
  const overdue = useAppSelector(selectTasksOverdue);

  if (!user) {
    return <EmptyState message="User not found" />;
  }

  const openCount = tasks.filter((t) => t.status !== "done").length;
  const doneCount = tasks.filter((t) => t.status === "done").length;

  return (
    <main className="p-4 max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{user.name}</h1>
        <p className="text-sm text-slate-500">{user.email}</p>
        <p className="mt-2 text-sm text-slate-600">
          <span className="font-medium">{openCount}</span> open ·{" "}
          <span className="font-medium">{doneCount}</span> done
        </p>
      </div>

      <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="mb-3 font-semibold text-slate-800">
          Tasks assigned to {user.name}
        </h2>
        {tasks.length === 0 ? (
          <p className="py-4 text-sm text-slate-400">
            No tasks assigned to this person.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {tasks.map((task) => (
              <li key={task.id}>
                <Link
                  to={`/tasks/${task.id}`}
                  className="flex flex-col gap-2 px-1 py-3 hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-slate-900">
                      {task.title}
                    </p>
                    <p className="text-xs text-slate-500">
                      Due {task.dueDate}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {Boolean(overdue[task.id]) && (
                      <span className="rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                        Overdue
                      </span>
                    )}
                    <span
                      className={`rounded px-2 py-0.5 text-xs font-medium ${statusPill[task.status]}`}
                    >
                      {statusLabels[task.status]}
                    </span>
                    <span
                      className={`rounded border px-2 py-0.5 text-xs ${getDeadlineStyle(task.dueDate)}`}
                    >
                      {task.dueDate}
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
