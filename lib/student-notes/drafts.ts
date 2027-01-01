// Unsaved writing, kept in this browser until the server has it.

import type { NoteChanges } from "@/lib/student-notes/types";

export interface Draft {
  baseVersion: number;
  changes: NoteChanges;
}

export interface DraftStore {
  read: (noteId: number) => Draft | null;
  write: (noteId: number, draft: Draft) => void;
  clear: (noteId: number) => void;
}

const key = (noteId: number) => `almahdrah-note-draft:${noteId}`;

/** Storage can be full or blocked (private windows); notes still save to the server then. */
function attempt<T>(action: () => T, fallback: T): T {
  try {
    return action();
  } catch {
    return fallback;
  }
}

export const browserDrafts: DraftStore = {
  read: (noteId) =>
    attempt(() => {
      const raw = localStorage.getItem(key(noteId));
      const draft = raw ? (JSON.parse(raw) as Draft) : null;
      return draft && typeof draft.baseVersion === "number" && draft.changes ? draft : null;
    }, null),
  write: (noteId, draft) => attempt(() => localStorage.setItem(key(noteId), JSON.stringify(draft)), undefined),
  clear: (noteId) => attempt(() => localStorage.removeItem(key(noteId)), undefined),
};
