import { Link, useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { selectProjectById } from "./projectsSlice";
import { deleteProjectThunk } from "./deleteProjectThunk";
import EmptyState from "../../components/EmptyState";
import { getDeadlineStyle } from "../../utility/dateUtilities";
import { useModal } from "../../hooks/useModal";
import Modal from "../../components/Modal";
import ProjectForm from "./ProjectForm";
import {
  selectFilteredTasks,
  selectProjectProgress,
  selectTasksOverdue,
} from "../tasks/tasksSlice";
import { selectAllUsers } from "../users/usersSlice";
import type { Status, Task, TaskFilter } from "../tasks/types";
import TasksForm from "../tasks/TasksForm";
import { selectCurrentUser } from "../auth/authSlice";
import { canMoveTask } from "../../utility/permissions";
import { moveTaskThunk } from "../tasks/moveTaskThunk";
import { MoreHorizontal } from "lucide-react";
import TaskFilterBar from "../tasks/TaskFilterBar";

export default function ProjectDetail() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { isOpenModal, openModal, closeModal, mode, lookupTitle } = useModal();
  const { id } = useParams<{ id: string }>();
  const project = useAppSelector((state) => selectProjectById(state, id || ""));
  const overDueTasks = useAppSelector(selectTasksOverdue);
  const users = useAppSelector(selectAllUsers);
  const currentUser = useAppSelector(selectCurrentUser);
  const { done: doneProjects, total: totalProjects } = useAppSelector((state) =>
    selectProjectProgress(state, id || ""),
  );
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [moveError, setMoveError] = useState<string | null>(null);
  const [filterValues, setFilterValues] = useState<TaskFilter>({
    search: "",
    priority: "",
    assigneeId: "",
  });
  const filteredTasks = useAppSelector((state) =>
    selectFilteredTasks(state, { ...filterValues, projectId: id || "" }),
  );

  const handleMove = async (taskId: string, targetStatus: Status) => {
    setMoveError(null);
    try {
      await dispatch(moveTaskThunk({ taskId, targetStatus })).unwrap();
      setOpenMenuId(null);
    } catch (err) {
      setMoveError(typeof err === "string" ? err : "Move not allowed.");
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

  if (!project) {
    return <EmptyState message="Project not found" />;
  }
  const onClose = () => {
    closeModal();
  };
  const defaultValue = {
    name: project?.name || "",
    description: project?.description || "",
    deadline: project?.deadline || "",
  };

  const grouped = filteredTasks.reduce(
    (acc, t) => {
      (acc[t.status] ??= []).push(t);
      return acc;
    },
    {} as Record<Task["status"], Task[]>,
  );

  const allStatus: { key: Task["status"]; label: string }[] = [
    { key: "todo", label: "Todo" },
    { key: "in_progress", label: "In Progress" },
    { key: "in_review", label: "In Review" },
    { key: "done", label: "Done" },
  ];


  return (
    <>
      {isOpenModal && (
        <Modal handleModal={onClose} title={lookupTitle[mode ?? "default"]}>
          {mode === "editProjectForm" && (
            <ProjectForm
              onClose={onClose}
              defaultValue={defaultValue}
              project={project}
            />
          )}
          {mode === "deleteProject" && (
            <div>
              <p>
                This will delete the project and all its tasks. Are you sure?
              </p>
              <div className="flex justify-between mt-4">
                <button
                  onClick={() => {
                    closeModal();
                  }}
                  className="cursor-pointer rounded-md border border-slate-300 px-4 py-2 text-sm font-medium transition hover:bg-slate-50"
                >
                  No
                </button>
                <button
                  onClick={() => {
                    dispatch(deleteProjectThunk(project.id));
                    closeModal();
                    navigate("/projects");
                  }}
                  className="cursor-pointer rounded-md border border-red-300 px-4 py-2 text-sm font-medium text-red-500 transition hover:bg-red-50"
                >
                  Yes
                </button>
              </div>
            </div>
          )}
          {mode === "createTaskForm" && (
            <TasksForm
              defaultValue={{
                title: "",
                description: "",
                projectId: "",
                assigneeId: "",
                priority: "",
                dueDate: "",
              }}
              onClose={closeModal}
              projectId={project.id}
              task={undefined}
            />
          )}
        </Modal>
      )}
      <main className="p-8 max-w-4xl mx-auto">
        {moveError && (
          <p role="alert" className="mb-3 text-sm text-red-600">
            {moveError}
          </p>
        )}
        <div className="flex justify-between px-4">
          <h1 className="text-3xl font-semibold mb-2">{project.name}</h1>
          <div className="flex gap-4">
            <button
              className="cursor-pointer rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              onClick={() => openModal("editProjectForm")}
            >
              Edit
            </button>
            <button
              className="cursor-pointer rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-red-500 transition hover:bg-red-50"
              onClick={() => openModal("deleteProject")}
            >
              Delete
            </button>
          </div>
        </div>
        <p className="text-gray-600 mb-4">{project.description}</p>
        <div className="mb-4 h-2 w-full rounded-full bg-slate-200">
          <div
            className="h-2 rounded-full bg-blue-600"
            style={{
              width: `${
                totalProjects === 0
                  ? 0
                  : Math.round((doneProjects / totalProjects) * 100)
              }%`,
            }}
          />
        </div>
        <p className="text-sm text-slate-600 mb-4">
          Progress:{" "}
          {totalProjects === 0
            ? 0
            : Math.round((doneProjects / totalProjects) * 100)}
          % ({doneProjects} of {totalProjects} done)
        </p>
        <div className="border-t pt-4">
          <span className={`text-sm ${getDeadlineStyle(project.deadline)}`}>
            Deadline: {project.deadline}
          </span>
        </div>
        <div className="border-t pt-4 flex justify-end">
          <button
            onClick={() => openModal("createTaskForm")}
            className="cursor-pointer rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Add Tasks
          </button>
        </div>
        <TaskFilterBar
          filterValues={filterValues}
          setFilterValues={setFilterValues}
        />
        {filteredTasks.length === 0 ? (
          <div className="mt-4">
            <EmptyState message="No tasks found" />
          </div>
        ) : (
          <div className="mt-1 pt-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {allStatus.map(({ key, label }) => {
              const list = grouped[key] ?? [];
              return (
                <div key={key} className="rounded-lg border bg-slate-50 p-3">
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
                        const assignee = t.assigneeId
                          ? users.find((u) => u.id === t.assigneeId)
                          : undefined;
                        const allowed = allStatus.filter(
                          (c) =>
                            currentUser && canMoveTask(currentUser, t, c.key),
                        );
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
                              <div className="flex items-start justify-between gap-2">
                                <h3 className="font-medium text-slate-900">
                                  {t.title}
                                </h3>
                              </div>
                              <div className="mt-2 flex items-center justify-between gap-2">
                                <span
                                  className={`rounded-full px-1.5 py-0.5 text-xs font-medium ${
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
                                <span className="shrink-0 rounded-full bg-red-600 px-2 py-0.5 text-xs font-medium text-white">
                                  Overdue
                                </span>
                              )}
                              {allowed.length > 0 && (
                                <button
                                  type="button"
                                  aria-label="Move to"
                                  aria-expanded={isMenuOpen}
                                  aria-haspopup="menu"
                                  className="cursor-pointer rounded-md border border-slate-300 p-1 hover:bg-slate-100"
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
        )}
      </main>
    </>
  );
}
