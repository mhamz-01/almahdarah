// Checks everything the browser sends before it reaches the database.

import { isNoteDoc } from "@/lib/student-notes/doc";
import { TITLE_MAX_LENGTH } from "@/lib/student-notes/format";
import type { NoteChanges, NoteTarget } from "@/lib/student-notes/types";

/** About 60,000 words with formatting. */
export const DOC_MAX_CHARS = 1_000_000;

type Result<T> = { ok: true; value: T } | { ok: false; error: string };

const isPositiveInt = (v: unknown): v is number => typeof v === "number" && Number.isInteger(v) && v > 0;

export function parseNoteId(value: string): number | null {
  const id = Number(value);
  return isPositiveInt(id) ? id : null;
}

export function validateNoteTarget(body: unknown): Result<NoteTarget> {
  const b = (typeof body === "object" && body !== null ? body : {}) as Record<string, unknown>;
  if (b.kind === "class" || b.kind === "free") return { ok: true, value: { kind: b.kind } };
  if (b.kind === "lesson" && isPositiveInt(b.lessonId)) return { ok: true, value: { kind: "lesson", lessonId: b.lessonId } };
  return { ok: false, error: "Invalid request" };
}

export function validateNoteSave(body: unknown): Result<{ baseVersion: number; changes: NoteChanges }> {
  const b = (typeof body === "object" && body !== null ? body : {}) as Record<string, unknown>;
  if (!isPositiveInt(b.baseVersion)) return { ok: false, error: "Invalid request" };

  const changes: NoteChanges = {};
  if (b.title !== undefined) {
    if (typeof b.title !== "string") return { ok: false, error: "Invalid title" };
    const title = b.title.trim();
    if (title.length > TITLE_MAX_LENGTH) return { ok: false, error: `Title must be ${TITLE_MAX_LENGTH} characters or fewer` };
    changes.title = title;
  }
  if (b.doc !== undefined) {
    if (!isNoteDoc(b.doc)) return { ok: false, error: "This note couldn't be read" };
    if (JSON.stringify(b.doc).length > DOC_MAX_CHARS) return { ok: false, error: "This note is too long. Please start a new one." };
    changes.doc = b.doc;
  }
  if (changes.title === undefined && changes.doc === undefined) return { ok: false, error: "Nothing to save" };
  return { ok: true, value: { baseVersion: b.baseVersion, changes } };
}
