import { Link } from "react-router-dom";
import { useAppSelector } from "../../app/hooks";
import EmptyState from "../../components/EmptyState";
import { selectAllProjects } from "./projectsSlice";
import { getDeadlineStyle } from "../../utility/dateUtilities";
import Modal from "../../components/Modal";
import ProjectForm from "./ProjectForm";
import { useProjectModal } from "../../hooks/useProjectModal";
import { selectProjectProgress } from "../tasks/tasksSlice";
import type { Project } from "./types";

function ProjectListItem({ project }: { project: Project }) {
  const { done: doneProjects, total: totalProjects } = useAppSelector(
    (state) => selectProjectProgress(state, project.id),
  );
  const percent =
    totalProjects === 0
      ? 0
      : Math.round((doneProjects / totalProjects) * 100);
  return (
    <li className="border rounded">
      <Link to={`/projects/${project.id}`} className="block m-2">
        <h2 className="text-xl font-bold">{project.name}</h2>
        <p>{project.description}</p>
        <span className={`text-sm ${getDeadlineStyle(project.deadline)}`}>
          Deadline: {project.deadline}
        </span>
        <p className="text-sm text-blue-500">
          Progress: {percent}% ({doneProjects} of {totalProjects} done)
        </p>
      </Link>
    </li>
  );
}

export default function ProjectPage() {
  const projects = useAppSelector(selectAllProjects);
  const { isOpenModal, openModal, closeModal, mode } = useProjectModal();
  const onClose = () => {
    closeModal();
  };
  return (
    <>
      {isOpenModal && (
        <Modal handleModal={() => closeModal()} title="Create Project">
          {mode === "form" ? (
            <ProjectForm
              onClose={onClose}
              defaultValue={{ name: "", deadline: "", description: "" }}
              project={undefined}
            />
          ) : (
            ""
          )}
        </Modal>
      )}
      <main className="p-8 max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold mb-4">Projects</h1>
        {projects.length === 0 ? (
          <EmptyState message="No projects available" />
        ) : (
          <ul className="space-y-4">
            {projects.map((project) => (
              <ProjectListItem key={project.id} project={project} />
            ))}
          </ul>
        )}
        <button onClick={() => openModal("form")}>Add Project +</button>
      </main>
    </>
  );
}
