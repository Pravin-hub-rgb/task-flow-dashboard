import type { SetStateAction } from "react";
import { Search } from "lucide-react";
import { useAppSelector } from "../../app/hooks";
import { selectAllUsers } from "../users/usersSlice";
import type { TaskFilter } from "./types";

export default function TaskFilterBar({
  filterValues,
  setFilterValues,
  showAssignee = true,
}: {
  filterValues: TaskFilter;
  setFilterValues: React.Dispatch<SetStateAction<TaskFilter>>;
  showAssignee?: boolean;
}) {
  const users = useAppSelector(selectAllUsers);
  const assignees = users.filter((u) => u.active && u.role === "employee");
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
      <div className="flex min-w-[200px] flex-1 flex-col gap-1">
        <label
          htmlFor="filter-search"
          className="text-xs font-semibold text-slate-600"
        >
          Search
        </label>
        <div className="relative w-full">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          />
          <input
            id="filter-search"
            type="search"
            value={filterValues.search}
            placeholder="Search by title or description…"
            className="w-full rounded-md border border-slate-300 bg-white py-1.5 pl-8 pr-3 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-200"
            onChange={(e) =>
              setFilterValues((prev) => ({ ...prev, search: e.target.value }))
            }
          />
        </div>
      </div>
      <div className="flex flex-col gap-1">
        <label
          htmlFor="filter-priority"
          className="text-xs font-semibold text-slate-600"
        >
          Priority
        </label>
        <select
          id="filter-priority"
          className="rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-200"
          value={filterValues.priority}
          onChange={(e) =>
            setFilterValues((prev) => ({
              ...prev,
              priority: e.target.value as TaskFilter["priority"],
            }))
          }
        >
          <option value="">All priorities</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
      </div>
      {showAssignee && (
        <div className="flex flex-col gap-1">
          <label
            htmlFor="filter-assignee"
            className="text-xs font-semibold text-slate-600"
          >
            Assignee
          </label>
          <select
            id="filter-assignee"
            className="rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-200"
            value={filterValues.assigneeId}
            onChange={(e) =>
              setFilterValues((prev) => ({
                ...prev,
                assigneeId: e.target.value,
              }))
            }
          >
            <option value="">All assignees</option>
            {assignees.map((emp) => (
              <option key={emp.id} value={emp.id}>
                {emp.id}: {emp.name}
              </option>
            ))}
          </select>
        </div>
      )}
      <div className="flex flex-col gap-1">
        <span
          className="text-xs font-semibold text-transparent"
          aria-hidden="true"
        >
          Reset
        </span>
        <button
          type="button"
          className="cursor-pointer rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-200"
          onClick={() =>
            setFilterValues({ search: "", priority: "", assigneeId: "" })
          }
        >
          Clear filters
        </button>
      </div>
    </div>
  );
}
