import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import z from "zod";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { addComment } from "./commentsSlice";
import { selectCurrentUser } from "../auth/authSlice";

const CommentFormFields = z.object({
  text: z
    .string()
    .min(1, "Comment cannot be empty")
    .max(500, "Keep it under 500 characters"),
});

type CommentFormValues = z.infer<typeof CommentFormFields>;

const MAX_LENGTH = 500;

export default function CommentForm({ taskId }: { taskId: string }) {
  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<CommentFormValues>({
    resolver: zodResolver(CommentFormFields),
    defaultValues: { text: "" },
  });
  const dispatch = useAppDispatch();
  const currentUser = useAppSelector(selectCurrentUser);
  const text = watch("text");
  const count = text.length;

  const onSubmit = (data: CommentFormValues) => {
    if (!currentUser) return;
    dispatch(
      addComment({
        taskId,
        createdBy: currentUser.id,
        text: data.text,
        createdAt: new Date().toISOString(),
      }),
    );
    reset();
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm"
      noValidate
    >
      <label
        htmlFor="comment-text"
        className="block text-sm font-semibold text-slate-800"
      >
        Add a comment
      </label>
      <textarea
        id="comment-text"
        rows={3}
        placeholder="Write a comment… (visible to anyone who can see this task)"
        aria-invalid={errors.text ? "true" : "false"}
        {...register("text")}
        className={`mt-2 w-full resize-y rounded-md border bg-white px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
          errors.text
            ? "border-red-500 focus:ring-red-200"
            : "border-slate-300 focus:ring-blue-200"
        }`}
      />
      <div className="mt-2 flex items-center justify-between gap-3">
        <p role="alert" className="text-sm text-red-600">
          {errors.text ? errors.text.message : "\u00A0"}
        </p>
        <div className="flex items-center gap-3">
          <span
            className={`text-xs tabular-nums ${
              count > MAX_LENGTH ? "text-red-600" : "text-slate-400"
            }`}
          >
            {count}/{MAX_LENGTH}
          </span>
          <button
            type="submit"
            className="cursor-pointer rounded-md bg-blue-600 px-4 py-2 min-h-11 font-medium text-white transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-300"
          >
            Post
          </button>
        </div>
      </div>
    </form>
  );
}
