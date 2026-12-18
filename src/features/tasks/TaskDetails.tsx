import { useNavigate, useParams } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { selectTaskById } from "./tasksSlice";
import { selectUserById, selectAllUsers } from "../users/usersSlice";
import EmptyState from "../../components/EmptyState";
import { getDeadlineStyle, formatDateTime } from "../../utility/dateUtilities";
import { selectActivityByTaskId } from "../activity/activitySlice";
import { useModal } from "../../hooks/useModal";
import Modal from "../../components/Modal";
import TasksForm from "./TasksForm";
import { deleteTaskThunk } from "./deleteTaskThunk";
import { selectCurrentUser } from "../auth/authSlice";
import { canSeeTask } from "../../utility/permissions";
import NotAllowed from "../../components/NotAllowed";
import { usePermissions } from "../auth/usePermissions";
import { selectCommentsByTaskId } from "../comments/commentsSlice";
import CommentForm from "../comments/CommentForm";

export default function TaskDetails() {
  const currentUser = useAppSelector(selectCurrentUser);

  const { openModal, isOpenModal, closeModal, lookupTitle, mode } = useModal();
  const { id } = useParams();
  const task = useAppSelector((state) => selectTaskById(state, id ?? ""));
  const assignee = useAppSelector((state) =>
    task?.assigneeId ? selectUserById(state, task.assigneeId) : undefined,
  );

  const activities = useAppSelector((state) =>
    selectActivityByTaskId(state, id ?? ""),
  );
  const comments = useAppSelector((state) =>
    selectCommentsByTaskId(state, id ?? ""),
  );
  const dispatch = useAppDispatch();
  const users = useAppSelector(selectAllUsers);
  const navigate = useNavigate();
  const { isAdmin } = usePermissions();
  if (!task) {
    return <EmptyState message="Task not found" />;
  }
  const defaultValue = {
    title: task.title || "",
    description: task.description || "",
    projectId: task.projectId || "",
    assigneeId: task.assigneeId || "",
    priority: task.priority || "",
    dueDate: task.dueDate || "",
  };

  if (!canSeeTask(currentUser, task)) {
    return <NotAllowed />;
  }
  const onClose = () => {
    closeModal();
  };
  return (
    <>
      {isOpenModal && (
        <Modal handleModal={onClose} title={lookupTitle[mode ?? "default"]}>
          {mode === "editTaskForm" && (
            <TasksForm
              defaultValue={defaultValue}
              onClose={onClose}
              projectId={task.projectId}
              task={task}
            />
          )}
          {mode === "deleteTask" && (
            <div>
              <p>This will delete the task. Are you sure?</p>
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
                    dispatch(deleteTaskThunk(task.id));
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
        </Modal>
      )}
      <main className="mx-auto max-w-4xl p-4 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-semibold">{task.title}</h1>
          {isAdmin && (
            <div className="flex gap-2">
              <button
                className="cursor-pointer rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                onClick={() => openModal("editTaskForm")}
              >
                Edit Task
              </button>
              <button
                className="cursor-pointer rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-red-500 transition hover:bg-red-50"
                onClick={() => openModal("deleteTask")}
              >
                Delete
              </button>
            </div>
          )}
        </div>
        <div className="rounded-lg border bg-white p-4 shadow-sm space-y-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-500">
              Description
            </h2>
            <p className="text-slate-800">{task.description}</p>
          </div>
          <div className="flex flex-wrap gap-6">
            <div>
              <h2 className="text-sm font-semibold text-slate-500">Assignee</h2>
              <p className="text-slate-800">
                {assignee ? assignee.name : "Unassigned"}
              </p>
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-500">Priority</h2>
              <span
                className={`rounded-full px-1.5 py-0.5 text-xs font-medium ${
                  task.priority === "high"
                    ? "bg-red-100 text-red-700"
                    : task.priority === "medium"
                      ? "bg-amber-100 text-amber-700"
                      : "bg-slate-100 text-slate-600"
                }`}
              >
                {task.priority}
              </span>
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-500">Due Date</h2>
              <p className={`text-sm ${getDeadlineStyle(task.dueDate)}`}>
                {task.dueDate}
              </p>
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-500">Status</h2>
              <p className="text-slate-800">{task.status}</p>
            </div>
          </div>
        </div>
        <section className="mt-6">
          <h2 className="text-lg font-semibold mb-3">Comments</h2>
          <CommentForm taskId={task.id} />
          {comments.length === 0 ? (
            <p className="text-sm text-slate-400">No comments yet</p>
          ) : (
            <ul className="space-y-2">
              {comments.map((comment) => {
                const author = users.find((u) => u.id === comment.createdBy);
                const initial = (author?.name ?? "?").charAt(0).toUpperCase();
                return (
                  <li
                    key={comment.id}
                    className="rounded-md border bg-white p-3 shadow-sm"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-2">
                        <span
                          aria-hidden="true"
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-medium text-blue-700"
                        >
                          {initial}
                        </span>
                        <span className="text-sm font-medium text-slate-800">
                          {author ? author.name : comment.createdBy}
                        </span>
                      </span>
                      {(() => {
                        const formatted = formatDateTime(comment.createdAt);
                        return formatted ? (
                          <time
                            className="text-xs text-slate-400"
                            dateTime={comment.createdAt}
                          >
                            {formatted}
                          </time>
                        ) : null;
                      })()}
                    </div>
                    <p className="mt-2 text-sm text-slate-700">
                      {comment.text}
                    </p>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
        <section className="mt-6">
          <h2 className="text-lg font-semibold mb-3">History</h2>
          {activities.length === 0 ? (
            <p className="text-sm text-slate-400">No history yet</p>
          ) : (
            <ul className="space-y-2">
              {activities.map((activity) => {
                const actor = users.find((u) => u.id === activity.updatedBy);
                return (
                  <li
                    key={activity.id}
                    className="rounded-md border bg-white p-3 shadow-sm"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                        {activity.type.replace("_", " ")}
                      </span>
                      {(() => {
                        const formatted = formatDateTime(activity.createdAt);
                        return formatted ? (
                          <time
                            className="text-xs text-slate-400"
                            dateTime={activity.createdAt}
                          >
                            {formatted}
                          </time>
                        ) : null;
                      })()}
                    </div>
                    <p className="mt-1 text-sm text-slate-800">
                      {activity.detail}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      by {actor ? actor.name : activity.updatedBy}
                    </p>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </main>
    </>
  );
}
