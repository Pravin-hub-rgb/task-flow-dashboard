export const AllStatus = ["todo", "in_progress", "in_review", "done"] as const;
export type Status =  typeof AllStatus[number]; 
export type Priority = "low" | "medium" | "high";

export interface Task {
  id: string;
  projectId: string;
  title: string;
  description: string;
  status: Status;
  priority: Priority;
  assigneeId: string | null;
  dueDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface TaskFilter {
  search: string;
  priority: Priority | "";
  assigneeId: string;
  projectId?: string;
}
