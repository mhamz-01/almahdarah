// Browser-side calls to /api/student/notes.

import { readApiJson } from "@/lib/read-api-json";
import type { NoteChanges, NoteRecord, NoteTarget } from "@/lib/student-notes/types";

const BASE = "/api/student/notes";

interface ApiBody {
  ok: boolean;
  error?: string;
  note?: NoteRecord;
  notes?: NoteRecord[];
}

export type SaveResult =
  | { type: "saved"; note: NoteRecord }
  | { type: "conflict"; note: NoteRecord }
  /** Trying again won't help (note deleted, signed out, note too long). */
  | { type: "rejected"; message: string };

const jsonRequest = (method: string, body: unknown): RequestInit => ({
  method,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

async function call(url: string, init?: RequestInit): Promise<{ status: number; body: ApiBody }> {
  const res = await fetch(url, init);
  return { status: res.status, body: await readApiJson<ApiBody>(res) };
}

async function callOk(url: string, init?: RequestInit): Promise<ApiBody> {
  const { body } = await call(url, init);
  if (!body.ok) throw new Error(body.error ?? "Something went wrong. Please try again.");
  return body;
}

export async function openNote(target: NoteTarget): Promise<NoteRecord> {
  return (await callOk(BASE, jsonRequest("POST", target))).note!;
}

export async function fetchNote(id: number): Promise<NoteRecord> {
  return (await callOk(`${BASE}/${id}`, { cache: "no-store" })).note!;
}

export async function fetchClassNotes(lessonId: number): Promise<NoteRecord[]> {
  return (await callOk(`${BASE}/for-lesson/${lessonId}`, { cache: "no-store" })).notes ?? [];
}

/** Browsers refuse larger requests that must outlive the page. */
const KEEPALIVE_MAX_BYTES = 60_000;

/** Throws when it's worth trying again (offline, server trouble). */
export async function saveNote(id: number, changes: NoteChanges, baseVersion: number, keepalive = false): Promise<SaveResult> {
  const request = jsonRequest("PATCH", { ...changes, baseVersion });
  const small = keepalive && new Blob([request.body as string]).size < KEEPALIVE_MAX_BYTES;
  const { status, body } = await call(`${BASE}/${id}`, { ...request, keepalive: small });
  if (body.ok) return { type: "saved", note: body.note! };
  if (status === 409 && body.note) return { type: "conflict", note: body.note };
  if (status >= 500) throw new Error(body.error);
  return { type: "rejected", message: status === 401 ? "Please sign in again to save this note" : (body.error ?? "This note couldn't be saved") };
}

/** Changes only the title, whatever else was edited meanwhile. */
export async function renameNote(id: number, title: string): Promise<NoteRecord> {
  let { version } = await fetchNote(id);
  for (let attempt = 0; attempt < 3; attempt++) {
    const result = await saveNote(id, { title }, version);
    if (result.type === "saved") return result.note;
    if (result.type === "rejected") throw new Error(result.message);
    version = result.note.version;
  }
  throw new Error("This note is being edited somewhere else. Please try again.");
}

export async function deleteNote(id: number): Promise<void> {
  await callOk(`${BASE}/${id}`, { method: "DELETE" });
}
