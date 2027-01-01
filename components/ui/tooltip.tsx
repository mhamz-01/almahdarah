"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

const DELAY = 350;
const EDGE = 8;

interface TooltipProps {
  label: string;
  /** Written after the label, e.g. "Ctrl+B". */
  keys?: string;
  className?: string;
  children: ReactNode;
}

/** A small label under a button when a mouse rests on it or the keyboard reaches it. Never on touch. */
export function Tooltip({ label, keys, className, children }: TooltipProps) {
  const [at, setAt] = useState<{ x: number; y: number } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const id = useId();

  useEffect(() => () => clearTimeout(timer.current), []);

  function show(el: HTMLElement, delay: number) {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const box = el.getBoundingClientRect();
      setAt({ x: box.left + box.width / 2, y: box.bottom + 6 });
    }, delay);
  }

  function hide() {
    clearTimeout(timer.current);
    setAt(null);
  }

  /** Centred under the button, but never past the edge of the window. */
  function place(el: HTMLElement | null) {
    if (!el || !at) return;
    const half = el.offsetWidth / 2;
    const x = Math.min(window.innerWidth - half - EDGE, Math.max(half + EDGE, at.x));
    el.style.left = `${x - half}px`;
    el.style.top = `${at.y}px`;
  }

  return (
    <span
      className={className}
      onPointerEnter={(e) => e.pointerType === "mouse" && show(e.currentTarget, DELAY)}
      onPointerLeave={hide}
      onPointerDown={hide}
      onFocus={(e) => e.target.matches(":focus-visible") && show(e.currentTarget, 0)}
      onBlur={hide}
    >
      {children}
      {at &&
        createPortal(
          <span
            ref={place}
            id={id}
            role="tooltip"
            className="pointer-events-none fixed z-[210] flex items-center gap-2 rounded-lg bg-[#24140f] px-2.5 py-1.5 text-[12.5px] font-medium whitespace-nowrap text-white shadow-[var(--shadow-md)]"
          >
            {label}
            {keys && <kbd className="font-mono text-[11.5px] text-white/65">{keys}</kbd>}
          </span>,
          document.body,
        )}
    </span>
  );
}
