import { LectureNotes } from "@/components/notes/lecture-notes";

/** Lecture notes published by Al-Mahdrah for a lesson (not the student's own). */
export function PublishedNotes({ markdown }: { markdown: string }) {
  return (
    <section className="rounded-[14px] border border-border bg-surface px-6 py-6 sm:px-8">
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-display text-[15px] text-ink uppercase">Lecture notes</h3>
        <span className="font-mono text-[10.5px] text-muted">Prepared from this lesson’s video</span>
      </div>
      <LectureNotes markdown={markdown} />
    </section>
  );
}
