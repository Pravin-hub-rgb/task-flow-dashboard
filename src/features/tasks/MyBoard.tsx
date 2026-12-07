import { Link } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { selectCurrentUser } from "../auth/authSlice";
import { selectTaskByAssignee, selectTasksOverdue } from "./tasksSlice";
import { moveTaskThunk } from "./moveTaskThunk";
import { selectAllProjects } from "../projects/projectsSlice";
import { selectAllUsers } from "../users/usersSlice";
import { getDeadlineStyle } from "../../utility/dateUtilities";
import { canMoveTask } from "../../utility/permissions";
import type { Status } from "./types";
import { MoreHorizontal } from "lucide-react";
import { useEffect, useState } from "react";

const columns: { key: Status; label: string }[] = [
  { key: "todo", label: "Todo" },
  { key: "in_progress", label: "In Progress" },
  { key: "in_review", label: "In Review" },
  { key: "done", label: "Done" },
];

export default function MyBoard() {
  const dispatch = useAppDispatch();
  const currentUser = useAppSelector(selectCurrentUser);
  const tasks = useAppSelector((state) =>
    selectTaskByAssignee(state, currentUser?.id || ""),
  );
  const overDueTasks = useAppSelector(selectTasksOverdue);
  const projects = useAppSelector(selectAllProjects);
  const users = useAppSelector(selectAllUsers);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [moveError, setMoveError] = useState<string | null>(null);

  const handleMove = async (taskId: string, targetStatus: Status) => {
    setMoveError(null);
    try {
      await dispatch(moveTaskThunk({ taskId, targetStatus })).unwrap();
      setOpenMenuId(null);
    } catch (err) {
      setMoveError(
        typeof err === "string" ? err : "Move not allowed.",
      );
    }
  };

  useEffect(() => {
    if (!openMenuId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenMenuId(null);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [openMenuId]);

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">My Board</h1>
      {moveError && (
        <p role="alert" className="mb-3 text-sm text-red-600">
          {moveError}
        </p>
      )}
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
                      const allowed = columns.filter(
                        (c) =>
                          currentUser && canMoveTask(currentUser, t, c.key),
                      );
                      const project = projects.find(
                        (p) => p.id === t.projectId,
                      );
                      const assignee = t.assigneeId
                        ? users.find((u) => u.id === t.assigneeId)
                        : undefined;
                      const isMenuOpen = openMenuId === t.id;

                      return (
                        <div
                          key={t.id}
                          className={`relative rounded-md border bg-white p-3 shadow-sm ${
                            isOverdue
                              ? "border-red-300 ring-1 ring-red-200"
                              : "border-slate-200"
                          }`}
                        >
                          <Link to={`/tasks/${t.id}`} className="block pr-20">
                            <h3 className="font-medium text-slate-900">
                              {t.title}
                            </h3>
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
                          </Link>

                          <div className="absolute top-2 right-2 flex items-center gap-2">
                            {isOverdue && (
                              <span className="shrink-0 rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                                Overdue
                              </span>
                            )}
                            {allowed.length > 0 && (
                              <button
                                type="button"
                                aria-label="Move to"
                                aria-expanded={isMenuOpen}
                                aria-haspopup="menu"
                                className="cursor-pointer rounded border border-gray-300 p-1 hover:bg-slate-100"
                                onClick={() =>
                                  setOpenMenuId(isMenuOpen ? null : t.id)
                                }
                              >
                                <MoreHorizontal size={16} />
                              </button>
                            )}
                          </div>

                          {isMenuOpen && allowed.length > 0 && (
                            <div
                              role="menu"
                              aria-label="Move to"
                              className="absolute top-8 right-2 z-20 w-40 rounded-md border border-slate-200 bg-white py-1 shadow-lg"
                            >
                              {allowed.map((c) => (
                                <button
                                  key={c.key}
                                  type="button"
                                  role="menuitem"
                                  className="block w-full px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-100"
                                  onClick={() => {
                                    void handleMove(t.id, c.key);
                                  }}
                                >
                                  Move to {c.label}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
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
