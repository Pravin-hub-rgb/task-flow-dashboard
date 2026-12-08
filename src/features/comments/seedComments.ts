import type { Comment } from "./types";

export const seedComments: Comment[] = [
  {
    id: "c1",
    taskId: "t1",
    createdBy: "u1",
    text: "Hero copy is approved. Keep the CTA above the fold on mobile.",
    createdAt: "2026-12-02T09:15:00.000Z",
  },
  {
    id: "c2",
    taskId: "t1",
    createdBy: "u2",
    text: "Blocked, waiting for the final illustrations from design.",
    createdAt: "2026-12-03T14:40:00.000Z",
  },
  {
    id: "c3",
    taskId: "t2",
    createdBy: "u3",
    text: "Lint and typecheck jobs are green. Adding the coverage report next.",
    createdAt: "2026-11-10T11:05:00.000Z",
  },
  {
    id: "c4",
    taskId: "t4",
    createdBy: "u1",
    text: "Wireframes reviewed. Two rounds of notes are in the shared doc.",
    createdAt: "2026-11-12T16:20:00.000Z",
  },
  {
    id: "c5",
    taskId: "t4",
    createdBy: "u4",
    text: "Fixed the spacing issues from round one, ready for another look.",
    createdAt: "2026-11-13T10:00:00.000Z",
  },
  {
    id: "c6",
    taskId: "t8",
    createdBy: "u3",
    text: "Role redirect edge case found: employee hitting /dashboard loops back. Needs a fix before sign-off.",
    createdAt: "2026-12-04T08:30:00.000Z",
  },
  {
    id: "c7",
    taskId: "t9",
    createdBy: "u2",
    text: "Palette v2 attached. Contrast ratios all pass AA.",
    createdAt: "2026-12-05T13:10:00.000Z",
  },
];
