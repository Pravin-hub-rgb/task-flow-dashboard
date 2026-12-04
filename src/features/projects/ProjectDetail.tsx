import { useParams } from "react-router-dom";
import { useAppSelector } from "../../app/hooks";
import { selectProjectById } from "./projectsSlice";
import EmptyState from "../../components/EmptyState";
import { getDeadlineStyle } from "../../utility/dateUtilities";

export default function ProjectDetail() {
  const { id } = useParams<{ id: string }>();
  const project = useAppSelector((state) => selectProjectById(state, id || ""));
  if (!project) {
    return <EmptyState message="Project not found" />;
  }
  return (
    <main className="p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-2">{project.name}</h1>
      <p className="text-gray-600 mb-4">{project.description}</p>
      <div className="border-t pt-4">
        <span className={`text-sm ${getDeadlineStyle(project.deadline)}`}>
          Deadline: {project.deadline}
        </span>
      </div>
    </main>
  );
}
