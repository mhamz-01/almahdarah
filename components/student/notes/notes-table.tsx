import Link from "next/link";
import type { ReactNode } from "react";
import { RowMenu } from "@/components/student/notes/row-menu";
import { FreeNoteIcon, LessonIcon, LiveClassIcon } from "@/components/student/portal-icons";
import { NOTE_KIND_LABEL } from "@/lib/student-notes/format";
import { nextSort, type NoteSort } from "@/lib/student-notes/list-view";
import type { NoteKind, NoteSummary } from "@/lib/student-notes/types";

export type NoteAction = "rename" | "delete";

const KIND: Record<NoteKind, { icon: (p: { className?: string }) => ReactNode; tag: string }> = {
  class: { icon: LiveClassIcon, tag: "bg-primary-soft text-primary" },
  lesson: { icon: LessonIcon, tag: "bg-border text-ink" },
  free: { icon: FreeNoteIcon, tag: "bg-gold/25 text-gold-ink" },
};

const cell = "border-b border-border px-1 md:px-2.5";
const headCell = `${cell} border-t h-[38px] text-left text-[13px] font-medium text-muted`;

function SortHeader({ by, sort, onSort, className, children }: { by: NoteSort["by"]; sort: NoteSort; onSort: (s: NoteSort) => void; className: string; children: ReactNode }) {
  const active = sort.by === by;
  return (
    <th scope="col" aria-sort={active ? (sort.ascending ? "ascending" : "descending") : "none"} className={`${headCell} ${className}`}>
      <button type="button" onClick={() => onSort(nextSort(sort, by))} className="-ml-1.5 h-9 rounded-md px-1.5 hover:bg-surface-2 hover:text-ink">
        {children} <span aria-hidden>{active ? (sort.ascending ? "↑" : "↓") : ""}</span>
      </button>
    </th>
  );
}

function NoteRow({ note, onAction }: { note: NoteSummary; onAction: (action: NoteAction, note: NoteSummary) => void }) {
  const { icon: Icon, tag } = KIND[note.kind];
  return (
    <tr className="group text-[14px] hover:bg-surface-2">
      <th scope="row" className={`${cell} text-left font-normal`}>
        <div className="flex h-11 items-center gap-2 md:gap-2.5">
          <Icon className="h-[18px] w-[18px] shrink-0 text-muted" />
          <Link href={note.href} prefetch={false} className="flex h-full min-w-0 flex-1 items-center gap-2.5 text-ink">
            <span dir="auto" className="truncate text-[14px] font-medium md:text-[14.5px]">{note.title}</span>
            <span
              aria-hidden
              className="ml-auto hidden shrink-0 rounded-md border border-border-strong bg-surface px-2 py-0.5 text-[12px] font-medium text-text opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 md:inline"
            >
              Open
            </span>
          </Link>
          {note.recordingHref && (
            <Link href={note.recordingHref} prefetch={false} className="hidden shrink-0 text-[12.5px] text-green underline-offset-2 hover:underline md:inline">
              Recording ready
            </Link>
          )}
        </div>
      </th>
      <td className={`${cell} hidden md:table-cell`}>
        <span className={`rounded-[5px] px-2 py-1 text-[12.5px] font-medium whitespace-nowrap ${tag}`}>{NOTE_KIND_LABEL[note.kind]}</span>
      </td>
      <td className={`${cell} hidden text-text md:table-cell`}>
        <div dir="auto" className="truncate">{note.course}</div>
      </td>
      <td className={`${cell} whitespace-nowrap text-muted`}>{note.editedLabel}</td>
      <td className={`${cell} px-0!`}>
        <RowMenu
          label={`More for ${note.title}`}
          items={[
            // A lesson note keeps its lesson's name.
            ...(note.kind === "lesson" ? [] : [{ label: "Rename", onSelect: () => onAction("rename", note) }]),
            { label: "Delete", danger: true, onSelect: () => onAction("delete", note) },
          ]}
        />
      </td>
    </tr>
  );
}

interface NotesTableProps {
  notes: NoteSummary[];
  sort: NoteSort;
  onSort: (sort: NoteSort) => void;
  onAction: (action: NoteAction, note: NoteSummary) => void;
}

export function NotesTable({ notes, sort, onSort, onAction }: NotesTableProps) {
  return (
    <>
      <table className="w-full table-fixed border-separate border-spacing-0">
        <thead>
          <tr>
            <SortHeader by="name" sort={sort} onSort={onSort} className="w-auto">Name</SortHeader>
            <th scope="col" className={`${headCell} hidden w-[14%] md:table-cell`}>Type</th>
            <th scope="col" className={`${headCell} hidden w-[19%] md:table-cell`}>Course</th>
            <SortHeader by="edited" sort={sort} onSort={onSort} className="w-[80px] md:w-[13%]">Edited</SortHeader>
            <th scope="col" className={`${headCell} w-10 md:w-11`}>
              <span className="sr-only">More</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {notes.map((note) => (
            <NoteRow key={note.id} note={note} onAction={onAction} />
          ))}
        </tbody>
      </table>
      <p role="status" className="px-2.5 py-3 text-[13px] text-muted">
        {notes.length ? `${notes.length} ${notes.length === 1 ? "note" : "notes"}` : "No notes match. Try another word or choose All."}
      </p>
    </>
  );
}
