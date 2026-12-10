import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import z from "zod";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { addProject, editProject } from "./projectsSlice";
import { selectCurrentUser } from "../auth/authSlice";
import type { Project } from "./types";

const ProjectFormFields = z.object({
  name: z.string().min(1, "Project name is required"),
  description: z.string().optional(),
  deadline: z
    .string()
    .min(1, "Deadline is required")
    .refine((val) => !isNaN(Date.parse(val)), { message: "Invalid date" }),
});
export type ProjectFormValues = z.infer<typeof ProjectFormFields>;

export default function ProjectForm({
  onClose,
  defaultValue,
  project,
}: {
  onClose: () => void;
  defaultValue: { name: string; deadline: string; description: string };
  project?: Project;
}) {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectCurrentUser);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<ProjectFormValues>({
    resolver: zodResolver(ProjectFormFields),
    defaultValues: defaultValue,
  });

  const onSubmit = (data: ProjectFormValues) => {
    const projectPayload = {
      userId: user?.id ?? "",
      ...data,
    };
    if (project) dispatch(editProject({ id: project.id, ...data }));
    else dispatch(addProject(projectPayload));
    reset();
    onClose();
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="border rounded-lg m-2 py-5 px-2"
    >
      <div className="mb-3">
        <label htmlFor="name">Name: </label>
        <input
          id="name"
          type="text"
          {...register("name")}
          placeholder="Enter Project Name"
          className="px-2 w-full border border-gray-500 rounded-md"
        />
        {errors.name ? (
          <p className="text-red-500 text-sm">{errors.name.message}</p>
        ) : null}
      </div>
      <div className="mb-3">
        <label htmlFor="description">Description: </label>
        <textarea
          id="description"
          {...register("description")}
          placeholder="Enter Project Description"
          className="px-2 w-full border border-gray-500 rounded-md"
        ></textarea>
        {errors.description ? (
          <p className="text-red-500 text-sm">{errors.description.message}</p>
        ) : null}
      </div>
      <div className="mb-3">
        <label htmlFor="deadline">Deadline: </label>
        <input
          id="deadline"
          {...register("deadline")}
          type="date"
          className="px-2 w-full border border-gray-500 rounded-md"
        />
        {errors.deadline ? (
          <p className="text-red-500 text-sm">{errors.deadline.message}</p>
        ) : null}
      </div>
      <button
        disabled={isSubmitting}
        className="rounded-md bg-blue-600 px-4 py-2 min-h-11 font-medium text-white cursor-pointer transition hover:bg-blue-700 disabled:opacity-50"
        type="submit"
      >
        {isSubmitting ? "Submitting..." : "Submit"}
      </button>
    </form>
  );
}
