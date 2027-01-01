"use client";

import { useState } from "react";
import { LectureScreen } from "@/components/student/lecture/lecture-screen";
import { LessonList } from "@/components/student/lecture/lesson-list";
import { MomentBar } from "@/components/student/lecture/moment-bar";
import { PublishedNotes } from "@/components/student/lecture/published-notes";
import { useLecturePlayer } from "@/components/student/lecture/use-lecture-player";
import { LazyLessonNotes } from "@/components/student/notes/lazy";
import { ExternalButtonLink, NoteButton } from "@/components/student/notes/note-button";
import { CloseIcon, NewTabIcon, NotesIcon } from "@/components/student/portal-icons";
import type { StudentCourse } from "@/lib/student-course";
import { studyHref } from "@/lib/student-notes/links";

const pagerClasses =
  "h-10 rounded-full border border-border-strong px-5 text-[13px] font-bold text-text transition-colors hover:border-ink hover:text-ink disabled:opacity-40";

export function CoursePlayer({ course, lessons, progress, notes, myNoteIds, initialLessonId }: StudentCourse) {
  const [writing, setWriting] = useState(false);
  const [moments, setMoments] = useState<number[]>([]);
  const { hostRef, current, index, previous, next, done, selectLesson, getTime, seekTo, stamps } = useLecturePlayer({
    lessons,
    progress,
    initialLessonId,
    autoAdvance: !writing,
  });

  const list = (wide: boolean) => (
    <LessonList
      lessons={lessons}
      currentId={current.id}
      done={done}
      hasPublishedNotes={(id) => Boolean(notes[id])}
      myNoteIds={myNoteIds}
      onSelect={selectLesson}
      wide={wide}
    />
  );

  return (
    <div className="flex flex-col gap-6">
      <div
        className={`grid gap-6 lg:grid-rows-[auto_1fr] ${
          writing ? "lg:grid-cols-[minmax(0,1.1fr)_minmax(380px,1fr)]" : "lg:grid-cols-[minmax(0,1fr)_340px]"
        }`}
      >
        <div>
          <LectureScreen hostRef={hostRef} />
          {writing && <MomentBar moments={moments} duration={current.duration_seconds} onSeek={seekTo} />}

          <div className="mt-5 flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="font-mono text-[11px] tracking-[0.16em] text-muted uppercase">
                Lesson {index + 1} of {lessons.length}
              </div>
              <h2 className="mt-1.5 font-display text-[20px] leading-tight text-ink">{current.title}</h2>
            </div>
            <div className="flex gap-2">
              <button type="button" disabled={!previous} onClick={() => previous && selectLesson(previous.id)} className={pagerClasses}>
                ← Previous
              </button>
              <button type="button" disabled={!next} onClick={() => next && selectLesson(next.id)} className={pagerClasses}>
                Next →
              </button>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2.5">
            <NoteButton tone={writing ? "outline" : "primary"} aria-expanded={writing} onClick={() => setWriting(!writing)}>
              <NotesIcon />
              {writing ? "Hide notes" : "Take notes"}
            </NoteButton>
            <ExternalButtonLink
              href={studyHref(course.id, current.position)}
              // Continue in the new tab from the same second. That tab pauses this one when it plays.
              onClick={(e) => (e.currentTarget.href = studyHref(course.id, current.position, getTime()))}
            >
              <NewTabIcon />
              Open study view
            </ExternalButtonLink>
          </div>
        </div>

        {writing ? (
          <aside
            aria-label="My notes"
            className="h-[min(78dvh,720px)] overflow-hidden rounded-[14px] border border-border-strong lg:sticky lg:top-6 lg:row-span-2 lg:h-[calc(100dvh-48px)] lg:max-h-[820px]"
          >
            <LazyLessonNotes
              key={current.id}
              lessonId={current.id}
              stamps={stamps}
              onSeek={seekTo}
              onMoments={setMoments}
              end={
                <button
                  type="button"
                  aria-label="Hide notes"
                  onClick={() => setWriting(false)}
                  // On a phone the "Hide notes" button is right above, and this would not fit.
                  className="hidden h-9 w-9 items-center justify-center rounded-lg text-ink hover:bg-surface-2 lg:flex"
                >
                  <CloseIcon />
                </button>
              }
            />
          </aside>
        ) : (
          <aside className="thin-scroll overflow-hidden rounded-[14px] border border-border bg-surface max-lg:order-last lg:row-span-2 lg:max-h-[calc(100vh-180px)] lg:self-start lg:overflow-y-auto">
            {list(false)}
          </aside>
        )}

        {notes[current.id] && (
          <div className="self-start">
            <PublishedNotes markdown={notes[current.id]} />
          </div>
        )}
      </div>

      {writing && <section className="overflow-hidden rounded-[14px] border border-border bg-surface">{list(true)}</section>}
    </div>
  );
}
