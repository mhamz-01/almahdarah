// How times, dates and titles are written in notes.

import { addDaysIso } from "@/lib/students";
import type { NoteKind } from "@/lib/student-notes/types";

export const TITLE_MAX_LENGTH = 160;

export const NOTE_KIND_LABEL: Record<NoteKind, string> = { class: "Live class", lesson: "Lesson", free: "Free note" };

const pad = (n: number) => String(n).padStart(2, "0");

/** 760 → "12:40", 3725 → "1:02:05". */
export function formatVideoTime(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(s / 3600);
  const rest = `${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
  return hours ? `${hours}:${rest}` : rest;
}

/** The student's own time of day, e.g. "8:42 PM". */
export function formatClockTime(date: Date): string {
  return date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

/** "2026-12-31" → "31 Dec". */
export function shortDay(iso: string): string {
  return new Date(`${iso.slice(0, 10)}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
}

/** "2026-12-31" → "Thursday 31 December". */
export function longDay(iso: string): string {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).replace(",", "");
}

export function editedLabel(updatedAt: string, todayIso: string): string {
  const day = updatedAt.slice(0, 10);
  if (day === todayIso) return "Today";
  if (day === addDaysIso(todayIso, -1)) return "Yesterday";
  const label = shortDay(day);
  return day.slice(0, 4) === todayIso.slice(0, 4) ? label : `${label} ${day.slice(0, 4)}`;
}

export function classNoteTitle(subject: string, classDate: string): string {
  const suffix = `, ${shortDay(classDate)}`;
  return `${subject.slice(0, TITLE_MAX_LENGTH - suffix.length)}${suffix}`;
}

export function displayTitle(title: string): string {
  return title.trim() || "Untitled note";
}
