import type { ReactNode } from "react";
import { SaveIndicator } from "@/components/student/notes/save-indicator";
import type { SaverState } from "@/lib/student-notes/note-saver";

interface NoteHeaderProps {
  leading: ReactNode;
  toolbar: ReactNode;
  trailing: ReactNode;
  /** The note has moved up under the header. */
  scrolled: boolean;
}

/**
 * The bar above a note. With enough width it is one row in three parts: the note, its tools
 * in the exact middle, and the actions. Otherwise the tools get a full-width row of their
 * own. It follows the notes panel (the nearest container), not the window.
 */
export function NoteHeader({ leading, toolbar, trailing, scrolled }: NoteHeaderProps) {
  return (
    <header
      className={`relative z-10 grid shrink-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 border-b border-border px-3 transition-shadow duration-200 @min-[640px]:px-4 @min-[1180px]:h-[60px] @min-[1180px]:grid-cols-[minmax(0,1fr)_auto_minmax(max-content,1fr)] ${
        scrolled ? "shadow-[var(--shadow-sm)]" : ""
      }`}
    >
      <div className="flex h-14 min-w-0 items-center gap-2">{leading}</div>
      <div className="order-last col-span-2 -mx-3 flex min-w-0 items-center justify-center border-t border-border px-2 py-1 @min-[640px]:-mx-4 @min-[640px]:px-3 @min-[1180px]:order-none @min-[1180px]:col-span-1 @min-[1180px]:mx-0 @min-[1180px]:h-full @min-[1180px]:border-x @min-[1180px]:border-t-0 @min-[1180px]:py-0">
        {toolbar}
      </div>
      <div className="flex items-center gap-1.5 justify-self-end">{trailing}</div>
    </header>
  );
}

interface NoteNameProps {
  icon: ReactNode;
  /** What kind of note this is, e.g. "Live class". */
  label: string;
  title: string;
  /** The title has scrolled out of view: show it here instead of the label. */
  showTitle: boolean;
  onShowTop: () => void;
  state: SaverState;
}

/** Which note this is, and whether it is saved. */
export function NoteName({ icon, label, title, showTitle, onShowTop, state }: NoteNameProps) {
  const line = "col-start-1 row-start-1 min-w-0 truncate transition duration-200 motion-reduce:transition-none";
  return (
    <>
      <span aria-hidden className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-primary-soft text-primary @min-[440px]:flex">
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <div className="grid overflow-hidden text-[14px] leading-5 font-semibold text-ink">
          <span aria-hidden={showTitle} className={`${line} ${showTitle ? "-translate-y-full opacity-0" : ""}`}>
            {label}
          </span>
          <button
            type="button"
            dir="auto"
            inert={!showTitle}
            title="Go to the top"
            onClick={onShowTop}
            className={`${line} w-fit max-w-full rounded text-left hover:text-primary ${showTitle ? "" : "translate-y-full opacity-0"}`}
          >
            {title}
          </button>
        </div>
        <SaveIndicator state={state} small />
      </div>
    </>
  );
}
