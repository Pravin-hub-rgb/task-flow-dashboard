type ActivityType = "created" | "status_changed" | "reassigned" | "edited";
export interface ActivityEntry {
  id: string;
  taskId: string;
  updatedBy: string;
  type: ActivityType;
  detail: string;
  createdAt: string;
}
