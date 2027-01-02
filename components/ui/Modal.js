"use client";

import { useEffect, useRef } from "react";

export default function Modal({ open, title, onClose, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);
  return (
    <dialog ref={ref} onClose={onClose} className="w-[92vw] max-w-md rounded-xl p-5 backdrop:bg-black/50 dark:bg-gray-900 dark:text-gray-100">
      <h2 className="mb-3 text-lg font-bold">{title}</h2>
      {children}
    </dialog>
  );
}
