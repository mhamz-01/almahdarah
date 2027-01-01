"use client";

import { useLayoutEffect, useRef } from "react";
import { TITLE_MAX_LENGTH } from "@/lib/student-notes/format";

interface NoteTitleProps {
  value: string;
  onChange: (title: string) => void;
  /** Enter was pressed: go on to the note itself. */
  onDone: () => void;
  autoFocus?: boolean;
  className?: string;
}

/** The title, on as many lines as it needs. It grows with the text, so it never scrolls. */
export function NoteTitle({ value, onChange, onDone, autoFocus, className = "" }: NoteTitleProps) {
  const ref = useRef<HTMLTextAreaElement>(null);

  // For browsers that can't size a field to its text on their own.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || CSS.supports("field-sizing", "content")) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [value]);

  return (
    <textarea
      ref={ref}
      dir="auto"
      rows={1}
      autoFocus={autoFocus}
      aria-label="Title"
      placeholder="Untitled note"
      maxLength={TITLE_MAX_LENGTH}
      value={value}
      onChange={(e) => onChange(e.target.value.replace(/\n/g, " "))}
      onKeyDown={(e) => {
        if ((e.key !== "Enter" && e.key !== "ArrowDown") || e.nativeEvent.isComposing) return;
        // Down moves to the note only from the end of the title.
        if (e.key === "ArrowDown" && e.currentTarget.selectionEnd < value.length) return;
        e.preventDefault();
        onDone();
      }}
      className={`field-sizing-content block w-full resize-none overflow-hidden bg-transparent font-semibold text-ink outline-none placeholder:text-ink/30 ${className}`}
    />
  );
}
