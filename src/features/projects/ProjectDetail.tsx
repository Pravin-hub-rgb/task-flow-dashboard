import { Link, useNavigate, useParams } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { selectProjectById } from "./projectsSlice";
import { deleteProjectThunk } from "./deleteProjectThunk";
import EmptyState from "../../components/EmptyState";
import { getDeadlineStyle } from "../../utility/dateUtilities";
import { useModal } from "../../hooks/useModal";
import Modal from "../../components/Modal";
import ProjectForm from "./ProjectForm";
import {
  selectProjectProgress,
  selectTaskByProject,
  selectTasksOverdue,
} from "../tasks/tasksSlice";
import { selectAllUsers } from "../users/usersSlice";
import type { Task } from "../tasks/types";
import TasksForm from "../tasks/TasksForm";

export default function ProjectDetail() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { isOpenModal, openModal, closeModal, mode, lookupTitle } = useModal();
  const { id } = useParams<{ id: string }>();
  const project = useAppSelector((state) => selectProjectById(state, id || ""));
  const overDueTasks = useAppSelector(selectTasksOverdue);
  const users = useAppSelector(selectAllUsers);
  const { done: doneProjects, total: totalProjects } = useAppSelector((state) =>
    selectProjectProgress(state, id || ""),
  );
  const tasks = useAppSelector((state) => selectTaskByProject(state, id || ""));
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

  const grouped = tasks.reduce(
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
                  className="border px-4 rounded"
                >
                  No
                </button>
                <button
                  onClick={() => {
                    dispatch(deleteProjectThunk(project.id));
                    closeModal();
                    navigate("/projects");
                  }}
                  className="text-red-500 border px-4 rounded"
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
        <div className="flex justify-between px-4">
          <h1 className="text-3xl font-bold mb-2">{project.name}</h1>
          <div className="flex gap-4">
            <button
              className="cursor-pointer"
              onClick={() => openModal("editProjectForm")}
            >
              Edit
            </button>
            <button
              className="cursor-pointer text-red-500"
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
            className="border px-2 rounded cursor-pointer"
          >
            Add Tasks
          </button>
        </div>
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
      </main>
    </>
  );
}
