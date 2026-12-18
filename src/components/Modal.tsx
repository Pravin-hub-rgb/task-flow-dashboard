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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="relative w-full max-w-xl rounded-lg border border-slate-200 bg-white p-4 shadow-lg">
        <button
          onClick={handleModal}
          aria-label="Close Modal"
          className="absolute top-2 right-2 cursor-pointer rounded-md px-2 py-1 text-lg leading-none text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          ✕
        </button>
        <h2 className="mb-3 pr-6 text-center text-xl font-semibold">{title}</h2>
        {children}
      </div>
    </div>
  );
}
