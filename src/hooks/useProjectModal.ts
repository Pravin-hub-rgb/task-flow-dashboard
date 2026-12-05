import { useState } from "react";

type Mode = "form" | "confirmation" | null;

export const useProjectModal = () => {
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

  return {isOpenModal, openModal, closeModal, mode};
};
