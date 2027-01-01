// What the Notes table shows: filtering, searching and sorting.

import type { NoteKind, NoteSummary } from "@/lib/student-notes/types";

export type NoteFilter = "all" | NoteKind;

export const NOTE_FILTERS: { value: NoteFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "class", label: "Live classes" },
  { value: "lesson", label: "Lessons" },
  { value: "free", label: "Free notes" },
];

export interface NoteSort {
  by: "name" | "edited";
  ascending: boolean;
}

/** Pressing the same column turns the order around; a new column starts with A–Z or newest first. */
export function nextSort(current: NoteSort, by: NoteSort["by"]): NoteSort {
  return current.by === by ? { by, ascending: !current.ascending } : { by, ascending: by === "name" };
}

export function filterAndSortNotes(notes: NoteSummary[], view: { filter: NoteFilter; query: string; sort: NoteSort }): NoteSummary[] {
  const words = view.query.toLowerCase().split(/\s+/).filter(Boolean);
  const direction = view.sort.ascending ? 1 : -1;
  return notes
    .filter((n) => view.filter === "all" || n.kind === view.filter)
    .filter((n) => {
      const text = `${n.title} ${n.course}`.toLowerCase();
      return words.every((w) => text.includes(w));
    })
    .sort((a, b) => direction * (view.sort.by === "name" ? a.title.localeCompare(b.title, undefined, { numeric: true }) : a.updatedAt.localeCompare(b.updatedAt)));
}
