import { Link } from "react-router-dom";
import { useAppSelector } from "../../app/hooks";
import EmptyState from "../../components/EmptyState";
import { selectAllProjects } from "./projectsSlice";
import { getDeadlineStyle } from "../../utility/dateUtilities";
import Modal from "../../components/Modal";
import ProjectForm from "./ProjectForm";
import { useModal } from "../../hooks/useModal";
import { selectProjectProgress } from "../tasks/tasksSlice";
import type { Project } from "./types";

function ProjectListItem({ project }: { project: Project }) {
  const { done: doneProjects, total: totalProjects } = useAppSelector((state) =>
    selectProjectProgress(state, project.id),
  );
  const percent =
    totalProjects === 0 ? 0 : Math.round((doneProjects / totalProjects) * 100);
  return (
    <li className="cursor-pointer rounded-lg border transition hover:bg-slate-50">
      <Link
        to={`/projects/${project.id}`}
        className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="min-w-0">
          <h2 className="text-lg font-semibold">{project.name}</h2>
          <p className="mt-0.5 text-sm text-slate-600">{project.description}</p>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <span
            className={`rounded-full border px-2 py-0.5 text-xs ${getDeadlineStyle(project.deadline)}`}
          >
            {project.deadline}
          </span>
          <div className="text-right">
            <p className="text-sm font-medium text-blue-500">{percent}%</p>
            <p className="text-xs text-slate-500">
              {doneProjects} of {totalProjects} done
            </p>
          </div>
        </div>
      </Link>
    </li>
  );
}

export default function ProjectPage() {
  const projects = useAppSelector(selectAllProjects);
  const { isOpenModal, openModal, closeModal, mode } = useModal();
  const onClose = () => {
    closeModal();
  };
  return (
    <>
      {isOpenModal && (
        <Modal handleModal={() => closeModal()} title="Create Project">
          {mode === "createProjectForm" && (
            <ProjectForm
              onClose={onClose}
              defaultValue={{ name: "", deadline: "", description: "" }}
              project={undefined}
            />
          )}
        </Modal>
      )}
      <main className="mx-auto max-w-4xl p-4 md:p-8">
        <h1 className="mb-4 text-2xl font-semibold">Projects</h1>
        {projects.length === 0 ? (
          <EmptyState message="No projects available" />
        ) : (
          <ul className="space-y-4">
            {projects.map((project) => (
              <ProjectListItem key={project.id} project={project} />
            ))}
          </ul>
        )}
        <button
          className="mt-6 cursor-pointer rounded-md bg-blue-600 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-blue-700"
          onClick={() => openModal("createProjectForm")}
        >
          Add Project
        </button>
      </main>
    </>
  );
}
