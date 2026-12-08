import { it, expect, describe } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import authReducer from "../auth/authSlice";
import usersReducer from "../users/usersSlice";
import { commentsReducer, selectAllComments } from "./commentsSlice";
import CommentForm from "./CommentForm";
import type { RootState } from "../../app/store";

function createTestStore() {
  return configureStore({
    reducer: {
      auth: authReducer,
      users: usersReducer,
      comments: commentsReducer,
    },
    preloadedState: {
      auth: { currentUserId: "u2" },
      comments: { ids: [], entities: {} },
    },
  });
}

function renderForm() {
  const store = createTestStore();
  render(
    <Provider store={store}>
      <CommentForm taskId="t1" />
    </Provider>,
  );
  return store;
}

describe("CommentForm", () => {
  it("adds a comment to the store on submit", async () => {
    const store = renderForm();

    fireEvent.change(screen.getByLabelText(/add a comment/i), {
      target: { value: "Blocked, waiting for the design" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Post" }));

    await waitFor(() => {
      const comments = selectAllComments(store.getState() as RootState);
      expect(comments).toHaveLength(1);
    });

    const comment = selectAllComments(store.getState() as RootState)[0];
    expect(comment.text).toBe("Blocked, waiting for the design");
    expect(comment.taskId).toBe("t1");
    expect(comment.createdBy).toBe("u2");
    expect(comment.id).toBeTruthy();
    expect(Date.parse(comment.createdAt)).not.toBeNaN();
  });

  it("shows a validation error and adds nothing when text is empty", async () => {
    const store = renderForm();

    fireEvent.click(screen.getByRole("button", { name: "Post" }));

    expect(
      await screen.findByText("Comment cannot be empty"),
    ).toBeInTheDocument();
    expect(selectAllComments(store.getState() as RootState)).toHaveLength(0);
  });

  it("resets the textarea after a successful post", async () => {
    renderForm();

    const textarea = screen.getByLabelText(/add a comment/i);
    fireEvent.change(textarea, { target: { value: "Looks good" } });
    fireEvent.click(screen.getByRole("button", { name: "Post" }));

    await waitFor(() => {
      expect(textarea).toHaveValue("");
    });
  });
});
