"use client";

import { useEffect, useState, type ReactNode } from "react";

/** Bottom sheet. Mounts children only while open. */
export function Sheet({ open, onClose, children }: { open: boolean; onClose: () => void; children: ReactNode }) {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    if (!open) return;
    const id = requestAnimationFrame(() => setShown(true));
    return () => {
      cancelAnimationFrame(id);
      setShown(false);
    };
  }, [open]);
  if (!open) return null;
  return (
    <>
      <div className="scrim" onClick={onClose} />
      <div className={`sheet ${shown ? "open" : ""}`} role="dialog" aria-modal="true">
        <div className="grab" />
        {children}
      </div>
    </>
  );
}
