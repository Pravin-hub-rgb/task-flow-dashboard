import { Link } from "react-router-dom";
import { useAppSelector } from "../../app/hooks";
import { selectCurrentUser } from "../auth/authSlice";
import {
  selectTaskByAssignee,
  selectTasksOverdue,
} from "./tasksSlice";
import { selectAllProjects } from "../projects/projectsSlice";
import { selectAllUsers } from "../users/usersSlice";
import { getDeadlineStyle } from "../../utility/dateUtilities";
import type { Status } from "./types";

const columns: { key: Status; label: string }[] = [
  { key: "todo", label: "Todo" },
  { key: "in_progress", label: "In Progress" },
  { key: "in_review", label: "In Review" },
  { key: "done", label: "Done" },
];

export default function MyBoard() {
  const currentUser = useAppSelector(selectCurrentUser);
  const tasks = useAppSelector((state) =>
    selectTaskByAssignee(state, currentUser?.id || ""),
  );
  const overDueTasks = useAppSelector(selectTasksOverdue);
  const projects = useAppSelector(selectAllProjects);
  const users = useAppSelector(selectAllUsers);

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">My Board</h1>
      <div className="overflow-x-auto">
        <div className="flex gap-4 min-w-[800px]">
          {columns.map(({ key, label }) => {
            const list = tasks.filter((t) => t.status === key);
            return (
              <div
                key={key}
                className="flex-1 rounded-lg border bg-slate-50 p-3"
              >
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="font-semibold text-slate-800">{label}</h2>
                  <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs font-medium text-slate-700">
                    {list.length}
                  </span>
                </div>
                <div className="flex flex-col gap-2">
                  {list.length === 0 ? (
                    <p className="text-sm text-slate-400">No tasks</p>
                  ) : (
                    list.map((t) => {
                      const isOverdue = Boolean(overDueTasks[t.id]);
                      const project = projects.find(
                        (p) => p.id === t.projectId,
                      );
                      const assignee = t.assigneeId
                        ? users.find((u) => u.id === t.assigneeId)
                        : undefined;
                      return (
                        <Link key={t.id} to={`/tasks/${t.id}`}>
                          <div
                            className={`rounded-md border bg-white p-3 shadow-sm ${
                              isOverdue
                                ? "border-red-300 ring-1 ring-red-200"
                                : "border-slate-200"
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <h3 className="font-medium text-slate-900">
                                {t.title}
                              </h3>
                              {isOverdue && (
                                <span className="shrink-0 rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                                  Overdue
                                </span>
                              )}
                            </div>
                            {project && (
                              <p className="mt-1 text-xs text-slate-500">
                                {project.name}
                              </p>
                            )}
                            <div className="mt-2 flex items-center justify-between gap-2">
                              <span
                                className={`rounded px-1.5 py-0.5 text-xs font-medium ${
                                  t.priority === "high"
                                    ? "bg-red-100 text-red-700"
                                    : t.priority === "medium"
                                      ? "bg-amber-100 text-amber-700"
                                      : "bg-slate-100 text-slate-600"
                                }`}
                              >
                                {t.priority}
                              </span>
                              <span
                                className={`text-xs ${getDeadlineStyle(t.dueDate)}`}
                              >
                                {t.dueDate}
                              </span>
                            </div>
                            <p className="mt-1 text-xs text-slate-500">
                              {assignee ? assignee.name : "Unassigned"}
                            </p>
                          </div>
                        </Link>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
