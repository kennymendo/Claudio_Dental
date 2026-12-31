"use client";

import { X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";

interface Props {
  open: boolean;
  onClose: () => void;
  labelledBy: string;
  children: ReactNode;
}

/** Modal sobre <dialog>: el navegador gestiona el foco, la tecla Escape y el fondo inerte. */
export function Modal({ open, onClose, labelledBy, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={labelledBy}
      onClose={onClose}
      onClick={(event) => event.target === event.currentTarget && onClose()}
      className="modal m-auto mb-0 max-h-[92dvh] w-full max-w-5xl overflow-y-auto overscroll-contain rounded-t-3xl bg-white p-0 text-ink sm:mb-auto sm:w-[calc(100%-3rem)] sm:rounded-3xl"
    >
      <div className="sticky top-0 z-10 h-0 text-right">
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar"
          className="m-4 inline-grid size-11 place-items-center rounded-full bg-white text-petrol shadow-lift transition-colors hover:bg-petrol hover:text-white"
        >
          <X aria-hidden className="size-5" />
        </button>
      </div>
      {children}
    </dialog>
  );
}
