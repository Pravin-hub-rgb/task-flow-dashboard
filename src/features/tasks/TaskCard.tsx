import { MoreHorizontal } from "lucide-react";
import { Link } from "react-router-dom";
import type { Status, Task } from "./types";
import { getDeadlineStyle } from "../../utility/dateUtilities";
import type { Project } from "../projects/types";
import type { User } from "../users/types";
import type { Dispatch, SetStateAction } from "react";
import { useDraggable } from "@dnd-kit/core";

type Props = {
  allowed: { key: Status; label: string }[];
  task: Task;
  assignee?: User;
  project?: Project;
  isOverdue: boolean;
  isMenuOpen: boolean;
  setOpenMenuId: Dispatch<SetStateAction<string | null>>;
  handleMove: (taskId: string, targetStatus: Status) => Promise<void>;
};

export default function TaskCard({
  allowed,
  task,
  project,
  assignee,
  isOverdue,
  isMenuOpen,
  setOpenMenuId,
  handleMove,
}: Props) {
  const { setNodeRef, attributes, listeners } = useDraggable({
    id: task.id,
    data: task,
  });
  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      data-testid={`task-card-${task.id}`}
      className={`relative rounded-md border bg-white p-3 shadow-sm ${
        isOverdue ? "border-red-300 ring-1 ring-red-200" : "border-slate-200"
      }`}
    >
      <Link to={`/tasks/${task.id}`} className="block pr-20" data-testid={`task-link-${task.id}`}>
        <h3 className="font-medium text-slate-900">{task.title}</h3>
        {project && (
          <p className="mt-1 text-xs text-slate-500">{project.name}</p>
        )}
        <div className="mt-2 flex items-center justify-between gap-2">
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
          <span className={`rounded-full px-2 py-0.5 text-xs ${getDeadlineStyle(task.dueDate)}`}>
            {task.dueDate}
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
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => setOpenMenuId(isMenuOpen ? null : task.id)}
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
              className="block w-full cursor-pointer px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-100"
              onClick={() => {
                void handleMove(task.id, c.key);
              }}
            >
              Move to {c.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
