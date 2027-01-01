// Shapes shared by the server, the API client and the editor.

import type { ClassWindow } from "@/lib/class-time";

export type NoteKind = "class" | "lesson" | "free";

/** A Tiptap document (or any node inside one). */
export interface NoteNode {
  type: string;
  text?: string;
  attrs?: Record<string, unknown>;
  marks?: { type: string; attrs?: Record<string, unknown> }[];
  content?: NoteNode[];
}

/** One note, with everything needed to edit it. */
export interface NoteRecord {
  id: number;
  kind: NoteKind;
  title: string;
  doc: NoteNode;
  version: number;
  updatedAt: string;
  classDate: string | null;
  classSubject: string | null;
  lessonId: number | null;
}

/** The parts of a note that can be edited. */
export interface NoteChanges {
  title?: string;
  doc?: NoteNode;
}

/** One row of the Notes page. */
export interface NoteSummary {
  id: number;
  kind: NoteKind;
  title: string;
  course: string;
  updatedAt: string;
  editedLabel: string;
  href: string;
  /** Set once the recording of a live class has been uploaded. */
  recordingHref: string | null;
}

/** What to open: today's class, a lesson, or a new free note. */
export type NoteTarget = { kind: "class" } | { kind: "free" } | { kind: "lesson"; lessonId: number };

/** A moment attached to a line: a time of day in class, or a second of the video. */
export interface Stamp {
  unit: "clock" | "video";
  /** Seconds into the video, or milliseconds since 1970 for a clock time. */
  value: number;
  label: string;
}

/** What "Join Zoom" needs. The link itself stays on the server. */
export interface JoinInfo {
  window: ClassWindow | null;
  /** The server's time when the page was made. */
  now: number;
}

/** Where "Note this moment" gets its time from (the clock, a video player…). */
export interface StampSource {
  read: () => Stamp | null;
}
