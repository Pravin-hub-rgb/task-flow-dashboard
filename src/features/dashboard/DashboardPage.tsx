import { useAppSelector } from "../../app/hooks";
import {
  selectAllProjectProgress,
  selectTaskProgress,
  selectWorkloadPerUser,
} from "../tasks/dashboardSelectors";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import { selectTasksOverdue } from "../tasks/tasksSlice";
import { Link } from "react-router-dom";
import { getDeadlineStyle } from "../../utility/dateUtilities";
import type { Status } from "../tasks/types";

const statusLabels: Record<Status, string> = {
  todo: "Todo",
  in_progress: "In Progress",
  in_review: "In Review",
  done: "Done",
};

const summaryMeta = [
  { key: "total", label: "Total Tasks", accent: "border-slate-300" },
  { key: "in_progress", label: "In Progress", accent: "border-blue-400" },
  { key: "done", label: "Done", accent: "border-emerald-400" },
  { key: "overdue", label: "Overdue", accent: "border-red-400" },
] as const;

const barColors: Record<string, string> = {
  todo: "#94a3b8",
  in_progress: "#3b82f6",
  in_review: "#f59e0b",
  done: "#10b981",
  overdue: "#ef4444",
};

export default function DashboardPage() {
  const metrics = useAppSelector(selectTaskProgress);
  const projects = useAppSelector(selectAllProjectProgress);
  const overdueTasks = useAppSelector(selectTasksOverdue);
  const overdueList = Object.values(overdueTasks);
  const workload = useAppSelector(selectWorkloadPerUser);

  const chartData = (["todo", "in_progress", "in_review", "done"] as const).map(
    (status) => ({
      status: statusLabels[status],
      count: metrics[status],
      fill: barColors[status],
    }),
  );

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-4 md:p-8">
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {summaryMeta.map(({ key, label, accent }) => (
          <div
            key={key}
            className={`rounded-lg border-l-4 ${accent} border border-slate-200 bg-white p-4 shadow-sm`}
          >
            <p className="text-sm text-slate-500">{label}</p>
            <p className="mt-1 text-3xl font-semibold text-slate-900">
              {metrics[key]}
            </p>
          </div>
        ))}
      </div>

      <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="mb-3 font-semibold text-slate-800">Tasks by status</h2>
        {metrics.total === 0 ? (
          <p className="py-8 text-center text-sm text-slate-400">
            No tasks yet — nothing to chart.
          </p>
        ) : (
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={chartData}>
              <XAxis dataKey="status" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar
                dataKey="count"
                barSize={40}
                radius={[4, 4, 0, 0]}
                shape={(props) => (
                  <rect
                    x={props.x}
                    y={props.y}
                    width={props.width}
                    height={props.height}
                    fill={props.payload?.fill ?? "#3b82f6"}
                    rx={4}
                  />
                )}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="mb-3 font-semibold text-slate-800">Project progress</h2>
        {projects.length === 0 ? (
          <p className="py-4 text-sm text-slate-400">No projects yet.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {projects.map((p) => (
              <li key={p.id}>
                <Link
                  to={`/projects/${p.id}`}
                  className="flex flex-col gap-2 px-1 py-3 hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-slate-900">
                      {p.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {p.done} of {p.total} done
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`rounded-full border px-2 py-0.5 text-xs ${getDeadlineStyle(p.deadline)}`}
                    >
                      {p.deadline}
                    </span>
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-28 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-emerald-500"
                          style={{ width: `${p.percentage}%` }}
                        />
                      </div>
                      <span className="w-10 text-right text-sm font-medium text-slate-700">
                        {p.percentage}%
                      </span>
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="mb-3 font-semibold text-slate-800">Workload</h2>
        {workload.length === 0 ? (
          <p className="py-4 text-sm text-slate-400">No team members yet.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {workload.map((person) => (
              <li key={person.id}>
                <Link
                  to={`/team/${person.id}`}
                  className="flex items-center justify-between px-1 py-3 hover:bg-slate-50"
                >
                  <span className="truncate font-medium text-slate-900">
                    {person.name}
                  </span>
                  <span
                    className={`ml-3 shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${
                      person.openCount > 0
                        ? "bg-blue-100 text-blue-700"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {person.openCount} open
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="mb-3 font-semibold text-slate-800">Overdue tasks</h2>
        {overdueList.length === 0 ? (
          <p className="py-4 text-sm text-slate-400">
            Nothing overdue — you&apos;re clear.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {overdueList.map((task) => (
              <li key={task.id}>
                <Link
                  to={`/tasks/${task.id}`}
                  className="flex items-center justify-between px-1 py-3 hover:bg-slate-50"
                >
                  <span className="truncate font-medium text-slate-900">
                    {task.title}
                  </span>
                  <span className="ml-3 shrink-0 rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">
                    {task.dueDate}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
