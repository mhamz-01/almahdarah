"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useState } from "react";
import { LectureScreen } from "@/components/student/lecture/lecture-screen";
import { MomentBar } from "@/components/student/lecture/moment-bar";
import { PublishedNotes } from "@/components/student/lecture/published-notes";
import { useLecturePlayer } from "@/components/student/lecture/use-lecture-player";
import { LazyLessonNotes } from "@/components/student/notes/lazy";
import { NoteButton } from "@/components/student/notes/note-button";
import { BulletListIcon, ChevronLeftIcon, ChevronRightIcon, MoonIcon, SunIcon } from "@/components/student/portal-icons";
import { SplitPane } from "@/components/ui/split-pane";
import { useThemeSwitch } from "@/lib/hooks/use-theme-switch";
import type { StudentCourse } from "@/lib/student-course";

const LessonDrawer = dynamic(() => import("@/components/student/lecture/lesson-drawer").then((m) => m.LessonDrawer), { ssr: false });

const roundButton = "flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-border-strong bg-surface text-ink hover:border-ink";

/** A lecture on one side, the student's notes on the other. Opens in its own tab. */
export function StudyView({ course, lessons, progress, notes, myNoteIds, initialLessonId, startSeconds }: StudentCourse & { startSeconds?: number }) {
  const [moments, setMoments] = useState<number[]>([]);
  const [listOpen, setListOpen] = useState(false);
  const theme = useThemeSwitch();
  const { hostRef, current, index, previous, next, done, selectLesson, seekTo, stamps } = useLecturePlayer({
    lessons,
    progress,
    initialLessonId,
    startSeconds,
    autoAdvance: false,
  });

  return (
    <div className="flex h-dvh flex-col bg-bg">
      <header className="flex shrink-0 items-center gap-2.5 border-b border-border bg-surface px-3 py-2.5 sm:px-5">
        <Link href={`/student/courses/${course.id}?lesson=${current.position}`} aria-label="Back to the course" className={roundButton}>
          <ChevronLeftIcon />
        </Link>
        <div className="mr-auto min-w-0">
          <p className="truncate text-[12.5px] text-muted">
            {course.title}, lesson {index + 1} of {lessons.length}
          </p>
          <h1 className="truncate text-[15.5px] font-semibold text-ink">{current.title}</h1>
        </div>
        <NoteButton aria-label="Lessons" className="max-sm:w-11 max-sm:px-0" onClick={() => setListOpen(true)}>
          <BulletListIcon />
          <span className="max-sm:hidden">Lessons</span>
        </NoteButton>
        <NoteButton className="max-md:hidden" disabled={!previous} onClick={() => previous && selectLesson(previous.id)}>
          <ChevronLeftIcon className="h-4 w-4" />
          Previous
        </NoteButton>
        <NoteButton className="max-md:hidden" disabled={!next} onClick={() => next && selectLesson(next.id)}>
          Next
          <ChevronRightIcon className="h-4 w-4" />
        </NoteButton>
        <button type="button" onClick={theme.toggle} aria-label={theme.isDark ? "Switch to light mode" : "Switch to dark mode"} className={`${roundButton} max-sm:hidden`}>
          {theme.isDark ? <SunIcon /> : <MoonIcon />}
        </button>
      </header>

      <SplitPane
        label="Resize the lecture and notes"
        storageKey="almahdrah-study-split"
        left={
          <div className="p-2 sm:p-4 lg:p-6">
            <LectureScreen hostRef={hostRef} />
            <MomentBar moments={moments} duration={current.duration_seconds} onSeek={seekTo} />
            {notes[current.id] && (
              <div className="mt-6 max-lg:hidden">
                <PublishedNotes markdown={notes[current.id]} />
              </div>
            )}
          </div>
        }
        right={<LazyLessonNotes key={current.id} lessonId={current.id} stamps={stamps} onSeek={seekTo} onMoments={setMoments} />}
      />

      {listOpen && (
        <LessonDrawer
          onClose={() => setListOpen(false)}
          lessons={lessons}
          currentId={current.id}
          done={done}
          hasPublishedNotes={(id) => Boolean(notes[id])}
          myNoteIds={myNoteIds}
          onSelect={(id) => {
            setListOpen(false);
            selectLesson(id);
          }}
        />
      )}
    </div>
  );
}
