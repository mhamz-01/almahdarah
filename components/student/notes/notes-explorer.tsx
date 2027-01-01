"use client";

import dynamic from "next/dynamic";
import { useDeferredValue, useMemo, useState } from "react";
import type { NoteDialogState } from "@/components/student/notes/note-dialogs";
import { NotesTable } from "@/components/student/notes/notes-table";
import { OpenNoteButton } from "@/components/student/notes/open-note-button";
import { NotesIcon, SearchIcon } from "@/components/student/portal-icons";
import { filterAndSortNotes, NOTE_FILTERS, type NoteFilter, type NoteSort } from "@/lib/student-notes/list-view";
import type { NoteSummary } from "@/lib/student-notes/types";

const NoteDialogs = dynamic(() => import("@/components/student/notes/note-dialogs").then((m) => m.NoteDialogs), { ssr: false });

/** The list of notes with its tabs, search and sorting. */
export function NotesExplorer({ initialNotes }: { initialNotes: NoteSummary[] }) {
  const [notes, setNotes] = useState(initialNotes);
  const [filter, setFilter] = useState<NoteFilter>("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<NoteSort>({ by: "edited", ascending: false });
  const [dialog, setDialog] = useState<NoteDialogState | null>(null);
  const search = useDeferredValue(query);
  const rows = useMemo(() => filterAndSortNotes(notes, { filter, query: search, sort }), [notes, filter, search, sort]);

  if (!notes.length) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-[18px] border border-dashed border-border-strong px-6 py-14 text-center">
        <NotesIcon className="h-8 w-8 text-muted" />
        <div>
          <h2 className="text-[17px] font-semibold text-ink">No notes yet</h2>
          <p className="mt-1.5 max-w-[420px] text-[14.5px] text-text">Notes you take in class, beside a lecture or on your own all appear here. Only you can see them.</p>
        </div>
        <OpenNoteButton target={{ kind: "free" }} tone="primary">
          Write your first note
        </OpenNoteButton>
      </div>
    );
  }

  return (
    <section aria-label="Your notes">
      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div role="group" aria-label="Show" className="-ml-2.5 flex flex-wrap">
          {NOTE_FILTERS.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              aria-pressed={filter === value}
              onClick={() => setFilter(value)}
              className={`h-10 border-b-2 px-2.5 text-[14px] whitespace-nowrap ${
                filter === value ? "border-ink font-semibold text-ink" : "border-transparent font-medium text-muted hover:text-ink"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <label className="flex h-10 w-full items-center gap-2.5 rounded-[10px] bg-surface-2 px-3 text-muted focus-within:ring-2 focus-within:ring-primary/50 sm:w-[260px]">
          <SearchIcon className="h-4 w-4 shrink-0" />
          <span className="sr-only">Search notes</span>
          <input
            type="search"
            dir="auto"
            placeholder="Search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="h-full min-w-0 flex-1 bg-transparent text-[16px] text-ink outline-none placeholder:text-muted sm:text-[14.5px]"
          />
        </label>
      </div>

      <NotesTable notes={rows} sort={sort} onSort={setSort} onAction={(action, note) => setDialog({ action, note })} />

      {dialog && (
        <NoteDialogs
          state={dialog}
          onClose={() => setDialog(null)}
          onRenamed={(id, title) => setNotes((prev) => prev.map((n) => (n.id === id ? { ...n, title } : n)))}
          onDeleted={(id) => setNotes((prev) => prev.filter((n) => n.id !== id))}
        />
      )}
    </section>
  );
}
