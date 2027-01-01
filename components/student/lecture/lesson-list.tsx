import { NotesIcon } from "@/components/student/portal-icons";
import type { CourseLessonRow } from "@/lib/types";

interface LessonListProps {
  lessons: CourseLessonRow[];
  currentId: number;
  done: ReadonlySet<number>;
  /** Lessons with published lecture notes. */
  hasPublishedNotes: (lessonId: number) => boolean;
  /** Lessons the student has written notes for. */
  myNoteIds: number[];
  onSelect: (lessonId: number) => void;
  /** Columns on a wide screen; one column otherwise. */
  wide?: boolean;
}

export function LessonList({ lessons, currentId, done, hasPublishedNotes, myNoteIds, onSelect, wide = false }: LessonListProps) {
  const doneCount = lessons.filter((l) => done.has(l.id)).length;

  return (
    <>
      <div className="sticky top-0 z-10 border-b border-border bg-surface px-4 py-3.5">
        <div className="font-display text-[13px] text-ink uppercase">Lessons</div>
        <div className="mt-1 font-mono text-[10.5px] text-muted">
          {doneCount} of {lessons.length} completed
        </div>
        <div className="mt-2 h-1 overflow-hidden rounded-full bg-surface-2">
          <div className="h-full rounded-full bg-primary-2 transition-[width] duration-300" style={{ width: `${(doneCount / lessons.length) * 100}%` }} />
        </div>
      </div>
      <ol className={wide ? "sm:grid sm:grid-cols-2 xl:grid-cols-3" : undefined}>
        {lessons.map((lesson, i) => {
          const active = lesson.id === currentId;
          const finished = done.has(lesson.id);
          return (
            <li key={lesson.id}>
              <button
                type="button"
                onClick={() => onSelect(lesson.id)}
                aria-current={active ? "true" : undefined}
                className={`flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-bg ${wide ? "" : "border-b border-border"} ${active ? "bg-bg" : ""}`}
              >
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border font-mono text-[10.5px] ${
                    finished ? "border-green bg-green text-white" : active ? "border-ink text-ink" : "border-border-strong text-muted"
                  }`}
                >
                  {finished ? "✓" : i + 1}
                </span>
                <span className={`min-w-0 text-[13px] leading-[1.4] ${active ? "font-bold text-ink" : "text-text"}`}>{lesson.title}</span>
                <span className="ml-auto flex shrink-0 items-center gap-1.5">
                  {myNoteIds.includes(lesson.id) && (
                    <span title="You have notes here" className="text-primary">
                      <NotesIcon className="h-4 w-4" />
                      <span className="sr-only">You have notes here</span>
                    </span>
                  )}
                  {hasPublishedNotes(lesson.id) && (
                    <span className="rounded-full bg-primary/10 px-2 py-0.5 font-mono text-[9.5px] tracking-[0.08em] text-primary uppercase">Notes</span>
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </>
  );
}
