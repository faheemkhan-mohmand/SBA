"use client";

import { useEffect, type ReactNode } from "react";

/** Lightweight modal (no Bootstrap JS dependency) used across admin CRUD screens. */
export default function AdminModal({
  title,
  onClose,
  children,
  wide = false,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
}) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="admin-modal-backdrop" role="dialog" aria-modal="true" aria-label={title} onClick={onClose}>
      <div className={"admin-modal" + (wide ? " admin-modal--wide" : "")} onClick={(e) => e.stopPropagation()}>
        <div className="admin-modal__head">
          <h6>{title}</h6>
          <button type="button" className="admin-modal__close" aria-label="Close" onClick={onClose}>
            ×
          </button>
        </div>
        <div className="admin-modal__body">{children}</div>
      </div>
    </div>
  );
}
