import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { selectAllEmployees, setUserActive } from "./usersSlice";
import { addTeamMemberThunk } from "./addTeamMemberThunk";

const memberSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().min(1, "Email is required").email("Enter a valid email"),
  password: z.string().min(4, "Password must be at least 4 characters"),
});

type MemberValues = z.infer<typeof memberSchema>;

export default function TeamManagementPage() {
  const dispatch = useAppDispatch();
  const employees = useAppSelector(selectAllEmployees);
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<MemberValues>({
    resolver: zodResolver(memberSchema),
    defaultValues: { name: "", email: "", password: "" },
  });

  const onSubmit = async (values: MemberValues) => {
    setFormError(null);
    setSuccessMessage(null);
    try {
      await dispatch(addTeamMemberThunk(values)).unwrap();
      reset();
      setSuccessMessage(`${values.name.trim()} has been added to the team.`);
    } catch (err) {
      setFormError(
        typeof err === "string" ? err : "Something went wrong. Try again.",
      );
    }
  };

  return (
    <main className="mx-auto max-w-4xl space-y-6 p-4 md:p-8">
      <h1 className="text-2xl font-semibold text-slate-900">Team</h1>

      <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="mb-3 font-semibold text-slate-800">Add member</h2>
        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="space-y-4"
        >
          <div>
            <label
              htmlFor="member-name"
              className="block text-sm font-medium"
            >
              Name
            </label>
            <input
              id="member-name"
              type="text"
              autoComplete="off"
              className="mt-1 w-full rounded-md border p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Full name"
              {...register("name")}
            />
            {errors.name && (
              <p className="mt-1 text-sm text-red-600">
                {errors.name.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="member-email"
              className="block text-sm font-medium"
            >
              Email
            </label>
            <input
              id="member-email"
              type="email"
              autoComplete="off"
              className="mt-1 w-full rounded-md border p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="name@company.com"
              {...register("email")}
            />
            {errors.email && (
              <p className="mt-1 text-sm text-red-600">
                {errors.email.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="member-password"
              className="block text-sm font-medium"
            >
              Password
            </label>
            <input
              id="member-password"
              type="password"
              autoComplete="new-password"
              className="mt-1 w-full rounded-md border p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="At least 4 characters"
              {...register("password")}
            />
            {errors.password && (
              <p className="mt-1 text-sm text-red-600">
                {errors.password.message}
              </p>
            )}
          </div>

          {formError && (
            <p role="alert" className="text-sm text-red-600">
              {formError}
            </p>
          )}
          {successMessage && (
            <p role="status" className="text-sm text-emerald-600">
              {successMessage}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="cursor-pointer rounded-md bg-blue-600 px-4 py-2 min-h-11 font-medium text-white transition hover:bg-blue-700 disabled:opacity-50"
          >
            {isSubmitting ? "Adding..." : "Add member"}
          </button>
        </form>
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="mb-3 font-semibold text-slate-800">Employees</h2>
        {employees.length === 0 ? (
          <p className="py-4 text-sm text-slate-400">No employees yet.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {employees.map((emp) => (
              <li
                key={emp.id}
                className={`flex flex-wrap items-center gap-3 py-3 ${
                  emp.active ? "" : "opacity-60"
                }`}
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-200 text-sm font-semibold text-slate-700">
                  {emp.name.charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-slate-900">
                    {emp.name}
                  </p>
                  <p className="truncate text-sm text-slate-500">
                    {emp.email}
                  </p>
                </div>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                    emp.active
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {emp.active ? "Active" : "Deactivated"}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    dispatch(setUserActive({ id: emp.id, active: !emp.active }))
                  }
                  className={`cursor-pointer rounded-md border px-3 py-1.5 text-sm font-medium transition focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    emp.active
                      ? "border-red-300 text-red-700 hover:bg-red-50"
                      : "border-emerald-300 text-emerald-700 hover:bg-emerald-50"
                  }`}
                >
                  {emp.active ? "Deactivate" : "Reactivate"}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
