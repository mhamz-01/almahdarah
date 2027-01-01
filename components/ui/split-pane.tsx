"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";

const MIN = 30;
const MAX = 70;
const clamp = (n: number) => Math.min(MAX, Math.max(MIN, n));

interface SplitPaneProps {
  left: ReactNode;
  right: ReactNode;
  /** Name for the divider, e.g. "Resize the lecture and notes". */
  label: string;
  /** Remembers the position in this browser under this name. */
  storageKey: string;
  initial?: number;
}

/** Two areas side by side with a divider to drag (or move with the arrow keys). Stacked on small screens. */
export function SplitPane({ left, right, label, storageKey, initial = 56 }: SplitPaneProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [percent, setPercent] = useState(initial);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    let saved = 0;
    try {
      saved = Number(localStorage.getItem(storageKey));
    } catch {}
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the browser's saved position isn't known on the server
    if (saved) setPercent(clamp(saved));
  }, [storageKey]);

  function remember(value: number) {
    try {
      localStorage.setItem(storageKey, String(Math.round(value)));
    } catch {}
  }

  function onPointerMove(e: PointerEvent) {
    const box = boxRef.current?.getBoundingClientRect();
    if (dragging && box) setPercent(clamp(((e.clientX - box.left) / box.width) * 100));
  }

  function stop() {
    setDragging(false);
    remember(percent);
  }

  function onKeyDown(e: KeyboardEvent) {
    const step = { ArrowLeft: -3, ArrowRight: 3 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = clamp(percent + step);
    setPercent(next);
    remember(next);
  }

  return (
    <div
      ref={boxRef}
      style={{ "--left": `${percent}%` } as CSSProperties}
      className="flex min-h-0 flex-1 flex-col lg:grid lg:grid-cols-[var(--left)_9px_minmax(0,1fr)]"
    >
      {/* A video would swallow the pointer while dragging over it. */}
      <div className={`soft-scroll shrink-0 lg:min-h-0 lg:overflow-y-auto ${dragging ? "pointer-events-none" : ""}`}>{left}</div>
      <div
        role="separator"
        aria-orientation="vertical"
        aria-label={label}
        aria-valuenow={Math.round(percent)}
        aria-valuemin={MIN}
        aria-valuemax={MAX}
        tabIndex={0}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          setDragging(true);
        }}
        onPointerMove={onPointerMove}
        onPointerUp={stop}
        onPointerCancel={stop}
        onKeyDown={onKeyDown}
        className="group hidden cursor-col-resize touch-none items-center justify-center border-x border-border bg-bg outline-none lg:flex"
      >
        <span className={`h-11 w-1 rounded-full transition-colors group-hover:bg-primary group-focus-visible:bg-primary ${dragging ? "bg-primary" : "bg-border-strong"}`} />
      </div>
      <div className="min-h-0 flex-1 lg:h-full">{right}</div>
    </div>
  );
}
