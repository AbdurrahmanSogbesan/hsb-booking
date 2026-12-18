"use client";

import { X } from "lucide-react";
import { useId, useLayoutEffect, useRef, type MouseEvent, type ReactNode } from "react";
import { cn } from "../utils/utils";

type DialogProps = {
  id?: string;
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  placement?: "center" | "sheet" | "fullscreen";
};

export function Dialog({
  id,
  open,
  onClose,
  title,
  description,
  children,
  footer,
  placement = "center",
}: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  // Closing in cleanup also covers Activity hiding the page on navigation,
  // so the dialog is not open again when the user comes back.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!open || !dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, [open]);

  const isFullscreen = placement === "fullscreen";

  function handleBackdropClick(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) event.currentTarget.close();
  }

  return (
    <dialog
      ref={dialogRef}
      id={id}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onClose={onClose}
      onClick={handleBackdropClick}
      className={cn(
        "p-0",
        isFullscreen
          ? "m-0 h-dvh max-h-none w-full max-w-none bg-ink text-white"
          : "max-h-[85dvh] bg-white text-ink shadow-xl backdrop:bg-ink/40",
        placement === "center" &&
          "m-auto w-[calc(100%-2rem)] max-w-md rounded-card transition-[opacity,scale] duration-200 starting:scale-95 starting:opacity-0",
        placement === "sheet" &&
          "mx-0 mt-auto mb-0 w-full max-w-none rounded-t-card transition-transform duration-300 ease-out starting:translate-y-full sm:m-auto sm:w-[calc(100%-2rem)] sm:max-w-md sm:rounded-card sm:starting:translate-y-0",
      )}
    >
      {isFullscreen ? (
        // Fullscreen content draws its own controls, including the close button.
        <>
          <h2 id={titleId} className="sr-only">
            {title}
          </h2>
          {children}
        </>
      ) : (
        <div className="flex max-h-[85dvh] flex-col">
          <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
            <div>
              <h2 id={titleId} className="text-lg font-semibold">
                {title}
              </h2>
              {description && (
                <p id={descriptionId} className="mt-0.5 text-sm text-ink-muted">
                  {description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              aria-label="Close"
              className="-mr-2 grid size-10 shrink-0 place-items-center rounded-full text-ink-muted hover:bg-blush hover:text-ink"
            >
              <X aria-hidden className="size-5" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
          {footer && <div className="border-t border-line px-5 py-4">{footer}</div>}
        </div>
      )}
    </dialog>
  );
}
