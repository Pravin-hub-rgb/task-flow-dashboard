import { Link } from "react-router-dom";
import { useAppSelector } from "../../app/hooks";
import EmptyState from "../../components/EmptyState";
import { selectAllProjects } from "./projectsSlice";
import { getDeadlineStyle } from "../../utility/dateUtilities";

export default function ProjectPage() {
  const projects = useAppSelector(selectAllProjects);
  return (
    <main className="p-8 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Projects</h1>
      {projects.length === 0 ? (
        <EmptyState message="No projects available" />
      ) : (
        <ul className="space-y-4">
          {projects.map((project) => (
            <li key={project.id} className="border rounded">
              <Link to={`/projects/${project.id}`} className="block m-2">
              <h2 className="text-xl font-bold">{project.name}</h2>
              <p>{project.description}</p>
              <span className={`text-sm ${getDeadlineStyle(project.deadline)}`}>
                Deadline: {project.deadline}
              </span>
              <p className="text-sm text-blue-500">
                Progress: Calculating...
              </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}