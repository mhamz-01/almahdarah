"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type ReactNode } from "react";
import { NoteButton, type NoteButtonTone } from "@/components/student/notes/note-button";
import { openNote } from "@/lib/student-notes/client";
import type { NoteTarget } from "@/lib/student-notes/types";

/** Opens a note in the full-page editor, creating it first when needed. */
export function OpenNoteButton({ target, tone, children }: { target: NoteTarget; tone?: NoteButtonTone; children: ReactNode }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [opening, startOpening] = useTransition();

  function open() {
    setError(null);
    startOpening(async () => {
      try {
        const note = await openNote(target);
        router.push(`/student/notes/${note.id}`);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Couldn't open this note");
      }
    });
  }

  return (
    <span className="relative inline-flex flex-col gap-1.5">
      <NoteButton tone={tone} onClick={open} disabled={opening} aria-busy={opening}>
        {children}
      </NoteButton>
      {error && (
        <span role="alert" className="max-w-[240px] rounded-md bg-surface px-2 py-1 text-[12.5px] font-medium text-red-600">
          {error}
        </span>
      )}
    </span>
  );
}
