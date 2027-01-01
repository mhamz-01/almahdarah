// Keeps the same note in step between this browser's tabs and windows.

import type { NoteRecord } from "@/lib/student-notes/types";

export interface TabSync {
  announce: (note: NoteRecord) => void;
  close: () => void;
}

export function createTabSync(noteId: number, onSaved: (note: NoteRecord) => void): TabSync {
  if (typeof BroadcastChannel === "undefined") return { announce: () => {}, close: () => {} };
  const channel = new BroadcastChannel(`almahdrah-note-${noteId}`);
  channel.onmessage = (e: MessageEvent<NoteRecord>) => onSaved(e.data);
  return { announce: (note) => channel.postMessage(note), close: () => channel.close() };
}
