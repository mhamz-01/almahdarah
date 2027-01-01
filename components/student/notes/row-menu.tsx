"use client";

import { useEffect, useRef, useState } from "react";
import { MoreIcon } from "@/components/student/portal-icons";

interface MenuItem {
  label: string;
  onSelect: () => void;
  danger?: boolean;
}

/** The "⋯" button at the end of a row and its small menu. */
export function RowMenu({ label, items }: { label: string; items: MenuItem[] }) {
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!boxRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div
      ref={boxRef}
      className="relative flex justify-end"
      onBlur={(e) => {
        if (open && e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-label={label}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex h-10 w-10 items-center justify-center rounded-lg text-muted hover:bg-border hover:text-ink"
      >
        <MoreIcon />
      </button>
      {open && (
        <div className="absolute top-10 right-0 z-20 min-w-[148px] rounded-xl border border-border bg-surface p-1 shadow-[var(--shadow-md)]">
          {items.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => {
                setOpen(false);
                item.onSelect();
              }}
              className={`flex h-10 w-full items-center rounded-lg px-3 text-[14px] font-medium hover:bg-surface-2 ${item.danger ? "text-red-600" : "text-ink"}`}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
