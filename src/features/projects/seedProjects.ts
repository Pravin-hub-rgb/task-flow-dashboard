import type { Project } from "./types";

export const seedProjects: Project[] = [
    {
        id: "1",
        name: "Project Alpha",
        deadline: "2023-12-31",
        description: "This is the first project.",
        createdAt: "2023-01-01",
        createdBy: "John Doe"
    },
    {
        id: "2",
        name: "Project Beta",
        deadline: "2026-12-30",
        description: "This is the second project.",
        createdAt: "2023-02-01",
        createdBy: "Jane Smith"
    }
];