import { useNavigate, useParams } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { deleteProject, selectProjectById } from "./projectsSlice";
import EmptyState from "../../components/EmptyState";
import { getDeadlineStyle } from "../../utility/dateUtilities";
import { useProjectModal } from "../../hooks/useProjectModal";
import Modal from "../../components/Modal";
import ProjectForm from "./ProjectForm";

export default function ProjectDetail() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { isOpenModal, openModal, closeModal, mode } = useProjectModal();
  const { id } = useParams<{ id: string }>();
  const project = useAppSelector((state) => selectProjectById(state, id || ""));
  if (!project) {
    return <EmptyState message="Project not found" />;
  }
  const onClose = () => {
    closeModal();
  };
  const defaultValue = {
    name: project?.name || "",
    description: project?.description || "",
    deadline: project?.deadline || "",
  };
  return (
    <>
      {isOpenModal && (
        <Modal handleModal={onClose} title={`${mode === "form" ? "Edit Form" : "Delete Project"}`}>
          {mode === "form" ? (
            <ProjectForm
              onClose={onClose}
              defaultValue={defaultValue}
              project={project}
            />
          ) : (
            ""
          )}
          {mode === "confirmation" ? (
            <div>
              <p>This will delete the project and all its tasks. Are you sure?</p>
             <div className="flex justify-between mt-4">
               <button
                onClick={() => {
                  closeModal();
                }}
                className="border px-4 rounded"
              >
                No
              </button>
               <button
                onClick={() => {
                  dispatch(deleteProject(project.id));
                  closeModal();
                  navigate("/projects");
                }}
                className="text-red-500 border px-4 rounded"
              >
                Yes
              </button>
             </div>
            </div>
          ) : (
            ""
          )}
        </Modal>
      )}
      <main className="p-8 max-w-4xl mx-auto">
        <div className="flex justify-between px-4">
          <h1 className="text-3xl font-bold mb-2">{project.name}</h1>
          <div className="flex gap-4">
            <button
              className="cursor-pointer"
              onClick={() => openModal("form")}
            >
              Edit
            </button>
            <button
              className="cursor-pointer text-red-500"
              onClick={() => openModal("confirmation")}
            >
              Delete
            </button>
          </div>
        </div>
        <p className="text-gray-600 mb-4">{project.description}</p>
        <div className="border-t pt-4">
          <span className={`text-sm ${getDeadlineStyle(project.deadline)}`}>
            Deadline: {project.deadline}
          </span>
        </div>
      </main>
    </>
  );
}
