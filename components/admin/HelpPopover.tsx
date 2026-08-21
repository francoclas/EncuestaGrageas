"use client";

import { useEffect, useRef, useState } from "react";

export function HelpPopover({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    function handleClickOutside(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  return (
    <div ref={ref} className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Ayuda"
        className="cursor-pointer rounded-full text-sm text-paper-muted opacity-70 transition-opacity duration-200 hover:opacity-100"
      >
        💡
      </button>
      {open && (
        <div className="absolute left-0 top-full z-10 mt-2 w-64 rounded-md border border-gold/30 bg-card-bg p-3 text-xs leading-relaxed text-paper-muted shadow-lg">
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Cerrar"
            className="absolute right-2 top-2 cursor-pointer text-paper-muted hover:text-gold-active"
          >
            ×
          </button>
          <p className="pr-4">{text}</p>
        </div>
      )}
    </div>
  );
}
