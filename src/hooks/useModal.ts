import { useState } from "react";

type Mode = "createProjectForm" | "editProjectForm" | "createTaskForm" | "deleteProject" | "editTaskForm" | "deleteTask" | null;



export const useModal = () => {
  const [isOpenModal, setIsOpenModal] = useState(false);
  const [mode, setMode] = useState<Mode>(null);
  const openModal = (modeValue:Mode) => {
    setIsOpenModal(true);
    setMode(modeValue);
  };
  const closeModal = () => {
    setIsOpenModal(false);
    setMode(null);
  };
  const lookupTitle = {
    "createProjectForm": "Create New Project",
    "editProjectForm": "Edit Project",
    "createTaskForm": "Create new Task",
    "deleteProject": "Delete Project",
    "editTaskForm": "Edit Task",
    "deleteTask": "Delete Task",
    "default": ""
  } as Record<string, string> 

  return {isOpenModal, openModal, closeModal, mode, lookupTitle};
};
