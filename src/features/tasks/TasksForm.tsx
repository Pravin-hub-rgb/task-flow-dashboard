import { useForm, type DefaultValues } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import z from "zod";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { selectAllUsers } from "../users/usersSlice";
import { createTask } from "./createTaskThunk";
import type { Priority, Task } from "./types";
import { editTaskThunk } from "./editTaskThunk";

const TasksFormFields = z.object({
  title: z.string().min(1, "Task name is required"),
  description: z.string(),
  projectId: z.string().min(1, "Project Id is required"),
  assigneeId: z.string().nullable(),
  priority: z.enum(["low", "medium", "high"], {
    message: "Priority is required",
  }),
  dueDate: z.string().min(1, "Date is required."),
});

type TasksFormValues = z.infer<typeof TasksFormFields>;
export default function TasksForm({
  projectId,
  onClose,
  defaultValue,
  task,
}: {
  projectId: string;
  onClose: () => void;
  defaultValue: {
    title: string;
    description: string;
    projectId: string;
    assigneeId: string;
    priority: Priority | "";
    dueDate: string;
  };
  task: Task | undefined;
}) {
  const dispatch = useAppDispatch();
  const users = useAppSelector(selectAllUsers);
  const assignees = users.filter((u) => u.active && u.role === "employee");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<TasksFormValues>({
    resolver: zodResolver(TasksFormFields),
    defaultValues: defaultValue as DefaultValues<TasksFormValues>,
  });

  const onSubmit = (data: TasksFormValues) => {
    const payload = {
      ...data,
      assigneeId: data.assigneeId === "" ? null : data.assigneeId,
    };
    if (task) {
      dispatch(editTaskThunk({ ...payload, id: task.id }));
    } else dispatch(createTask(payload));
    reset();
    onClose();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="mb-3">
        <label htmlFor="title">Title: </label>
        <input
          id="title"
          type="text"
          {...register("title")}
          placeholder="Enter Project Name"
          className="px-2 w-full border border-gray-500 rounded-md"
        />
        {errors.title ? (
          <p className="text-red-500 text-sm">{errors.title.message}</p>
        ) : null}
      </div>
      <div className="mb-3">
        <label htmlFor="description">Description: </label>
        <textarea
          id="description"
          {...register("description")}
          placeholder="Enter Project Name"
          className="px-2 w-full border border-gray-500 rounded-md"
        />
        {errors.description ? (
          <p className="text-red-500 text-sm">{errors.description.message}</p>
        ) : null}
      </div>
      <div className="mb-3">
        <label htmlFor="projectId">Project ID: </label>
        <input
          id="projectId"
          type="text"
          value={projectId}
          readOnly
          {...register("projectId")}
          placeholder="Enter Project Name"
          className="px-2 w-full border border-gray-500 rounded-md"
        />
        {errors.projectId ? (
          <p className="text-red-500 text-sm">{errors.projectId.message}</p>
        ) : null}
      </div>
      <div className="mb-3">
        <label htmlFor="assigneeId">Assignee ID: </label>
        <select
          id={"assigneeId"}
          {...register("assigneeId")}
          className="border rounded-md"
        >
          <option value="">Select employee</option>
          {assignees.map((emp) => (
            <option key={emp.id} value={emp.id}>
              {emp.id}: {emp.name}
            </option>
          ))}
        </select>
        {errors.assigneeId ? (
          <p className="text-red-500 text-sm">{errors.assigneeId.message}</p>
        ) : null}
      </div>
      <div className="mb-3">
        <label htmlFor="priority">Priority : </label>
        <select
          {...register("priority")}
          className="border rounded-md"
          name="priority"
          id="priority"
        >
          <option value="">Select Priority</option>
          <option value="low">low</option>
          <option value="medium">medium</option>
          <option value="high">high</option>
        </select>
        {errors.priority ? (
          <p className="text-red-500 text-sm">{errors.priority.message}</p>
        ) : null}
      </div>
      <div className="mb-3">
        <label htmlFor="dueDate">Due Date: </label>
        <input
          id="dueDate"
          type="date"
          {...register("dueDate")}
          placeholder="Enter Project Name"
          className="px-2 w-full border border-gray-500 rounded-md"
        />
        {errors.dueDate ? (
          <p className="text-red-500 text-sm">{errors.dueDate.message}</p>
        ) : null}
      </div>
      <button className="rounded-md bg-blue-600 px-4 py-2 min-h-11 font-medium text-white cursor-pointer transition hover:bg-blue-700" type="submit">
        {isSubmitting ? "Submitting..." : "Submit"}
      </button>
    </form>
  );
}
