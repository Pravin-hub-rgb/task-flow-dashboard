import type { ReactNode } from "react";

export default function Modal({
  handleModal,
  title,
  children,
}: {
  handleModal: () => void;
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="bg-black/50 fixed inset-0 z-50 flex justify-center items-center">
      <div className="relative max-w-xl w-full bg-white rounded-lg p-4 border-2 ">
        <button
          onClick={handleModal}
          className="text-xl absolute top-1 right-1 px-2 rounded-md text-red-700 cursor-pointer"
          aria-label="Close Modal"
        >
          x
        </button>
        <h2 className="text-xl font-semibold text-center">{title}</h2>
        {children}
      </div>
    </div>
  );
}
