import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { selectCurrentUser } from "../auth/authSlice";
import { selectFilteredTasks, selectTasksOverdue } from "./tasksSlice";
import { moveTaskThunk } from "./moveTaskThunk";
import { selectAllProjects } from "../projects/projectsSlice";
import { selectAllUsers } from "../users/usersSlice";
import { canMoveTask } from "../../utility/permissions";
import type { Status, TaskFilter } from "./types";
import EmptyState from "../../components/EmptyState";
import TaskFilterBar from "./TaskFilterBar";
import { useEffect, useState, type ReactNode } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  pointerWithin,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import TaskCard from "./TaskCard";

const columns: { key: Status; label: string }[] = [
  { key: "todo", label: "Todo" },
  { key: "in_progress", label: "In Progress" },
  { key: "in_review", label: "In Review" },
  { key: "done", label: "Done" },
];

function Column({
  status,
  label,
  count,
  children,
}: {
  status: Status;
  label: string;
  count: number;
  children: ReactNode;
}) {
  const { setNodeRef } = useDroppable({ id: status });
  return (
    <div
      ref={setNodeRef}
      data-testid={`column-${status}`}
      className="flex-1 rounded-lg border bg-slate-50 p-3"
    >
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-semibold text-slate-800">{label}</h2>
        <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs font-medium text-slate-700">
          {count}
        </span>
      </div>
      <div className="flex flex-col gap-2">{children}</div>
    </div>
  );
}

export default function MyBoard() {
  const dispatch = useAppDispatch();
  const currentUser = useAppSelector(selectCurrentUser);
  const [filterValues, setFilterValues] = useState<TaskFilter>({
    search: "",
    priority: "",
    assigneeId: "",
  });
  const filteredTasks = useAppSelector((state) =>
    currentUser
      ? selectFilteredTasks(state, {
          search: filterValues.search,
          priority: filterValues.priority,
          assigneeId: currentUser.id,
        })
      : [],
  );
  const overDueTasks = useAppSelector(selectTasksOverdue);
  const projects = useAppSelector(selectAllProjects);
  const users = useAppSelector(selectAllUsers);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [moveError, setMoveError] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  );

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

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveId(null);
    if (!event.over) return;
    const target = event.over.id;
    if (target === "todo" || target === "in_progress" || target === "in_review" || target === "done") {
      void handleMove(event.active.id.toString(), target);
    }
  };

  const activeTask = activeId
    ? filteredTasks.find((t) => t.id === activeId)
    : undefined;

  return (
    <div className="p-4">
      <h1 className="text-2xl font-semibold mb-4">My Board</h1>
      {moveError && (
        <p role="alert" className="mb-3 text-sm text-red-600">
          {moveError}
        </p>
      )}
      <div className="mb-4">
        <TaskFilterBar
          filterValues={filterValues}
          setFilterValues={setFilterValues}
          showAssignee={false}
        />
      </div>
      {filteredTasks.length === 0 ? (
        <EmptyState message="No tasks found" />
      ) : (
        <div className="overflow-x-auto">
        <DndContext
          sensors={sensors}
          collisionDetection={pointerWithin}
          onDragStart={(event: DragStartEvent) => {
            setActiveId(event.active.id.toString());
          }}
          onDragEnd={handleDragEnd}
          onDragCancel={() => setActiveId(null)}
        >
          <div className="flex gap-4 min-w-[800px]">
            {columns.map(({ key, label }) => {
              const list = filteredTasks.filter((t) => t.status === key);
              return (
                <Column key={key} status={key} label={label} count={list.length}>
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
                        <TaskCard
                          key={t.id}
                          task={t}
                          isOverdue={isOverdue}
                          allowed={allowed}
                          project={project}
                          assignee={assignee}
                          isMenuOpen={isMenuOpen}
                          setOpenMenuId={setOpenMenuId}
                          handleMove={handleMove}
                        />
                      );
                    })
                  )}
                </Column>
              );
            })}
          </div>
          <DragOverlay>
            {activeTask ? (
              <div className="opacity-80 rotate-2 shadow-lg pointer-events-none">
                <div className="rounded-md border border-slate-300 bg-white p-3">
                  <h3 className="font-medium text-slate-900">
                    {activeTask.title}
                  </h3>
                </div>
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
        </div>
      )}
    </div>
  );
}
