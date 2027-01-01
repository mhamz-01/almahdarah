"use client";

// The editor is the heavy part (Tiptap). It is downloaded only when a note is opened,
// and never on the server.

import dynamic from "next/dynamic";
import { NoteWorkspaceSkeleton } from "@/components/student/notes/notes-skeletons";

export const LazyNoteWorkspace = dynamic(() => import("@/components/student/notes/note-workspace").then((m) => m.NoteWorkspace), {
  ssr: false,
  loading: NoteWorkspaceSkeleton,
});

export const LazyLessonNotes = dynamic(() => import("@/components/student/notes/lesson-notes").then((m) => m.LessonNotes), {
  ssr: false,
  loading: NoteWorkspaceSkeleton,
});
