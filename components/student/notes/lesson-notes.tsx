"use client";

import { Suspense, use, useState, type ReactNode } from "react";
import { NoteButton } from "@/components/student/notes/note-button";
import { NoteWorkspace } from "@/components/student/notes/note-workspace";
import { NoteWorkspaceSkeleton } from "@/components/student/notes/notes-skeletons";
import { fetchClassNotes, openNote } from "@/lib/student-notes/client";
import { longDay, shortDay } from "@/lib/student-notes/format";
import type { NoteRecord, StampSource } from "@/lib/student-notes/types";

interface LessonNotesProps {
  lessonId: number;
  stamps: StampSource;
  onSeek: (seconds: number) => void;
  onMoments?: (seconds: number[]) => void;
  end?: ReactNode;
}

type Loaded = { lesson: NoteRecord; fromClass: NoteRecord[] } | { error: string };

async function load(lessonId: number): Promise<Loaded> {
  try {
    const [lesson, fromClass] = await Promise.all([
      openNote({ kind: "lesson", lessonId }),
      // Nice to have: the lesson's own notes still open without it.
      fetchClassNotes(lessonId).catch(() => []),
    ]);
    return { lesson, fromClass };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Couldn't open your notes" };
  }
}

/** The notes of one lesson, plus what the student wrote in its live class. Give it `key={lessonId}`. */
export function LessonNotes(props: LessonNotesProps) {
  const [notes, setNotes] = useState(() => load(props.lessonId));
  return (
    <Suspense fallback={<NoteWorkspaceSkeleton />}>
      <LoadedLessonNotes {...props} notes={notes} onRetry={() => setNotes(load(props.lessonId))} />
    </Suspense>
  );
}

function LoadedLessonNotes({ notes, onRetry, stamps, onSeek, onMoments, end }: LessonNotesProps & { notes: Promise<Loaded>; onRetry: () => void }) {
  const loaded = use(notes);
  const [openId, setOpenId] = useState<number | null>(null);
  const [visited, setVisited] = useState<ReadonlySet<number>>(new Set());

  if ("error" in loaded) {
    return (
      <div className="flex h-full min-h-[240px] flex-col items-center justify-center gap-4 bg-surface p-6 text-center">
        <p role="alert" className="text-[14.5px] text-text">{loaded.error}</p>
        <div className="flex gap-2">
          <NoteButton onClick={onRetry}>Try again</NoteButton>
          {end}
        </div>
      </div>
    );
  }

  const { lesson, fromClass } = loaded;
  const tabs = [
    { note: lesson, label: "Lesson notes", short: "Lesson" },
    ...fromClass.map((n) => {
      const day = fromClass.length > 1 && n.classDate ? `, ${shortDay(n.classDate)}` : "";
      return { note: n, label: `From your live class${day}`, short: `Live class${day}` };
    }),
  ];

  function show(id: number) {
    setOpenId(id);
    setVisited((prev) => new Set(prev).add(id));
  }

  const heading = fromClass.length ? (
    <div role="group" aria-label="Which notes" className="flex min-w-0 gap-0.5 rounded-[11px] bg-bg p-[3px]">
      {tabs.map(({ note, label, short }) => {
        const active = note.id === (openId ?? lesson.id);
        return (
          <button
            key={note.id}
            type="button"
            aria-pressed={active}
            onClick={() => show(note.id)}
            className={`h-8 truncate rounded-lg px-2.5 text-[13px] font-semibold transition-colors ${active ? "bg-surface text-ink shadow-[0_1px_3px_rgba(0,0,0,0.14)]" : "text-muted hover:text-ink"}`}
          >
            <span className="@min-[480px]:hidden">{short}</span>
            <span className="hidden @min-[480px]:inline">{label}</span>
          </button>
        );
      })}
    </div>
  ) : (
    <span className="pl-1.5 text-[14.5px] font-semibold text-ink">My notes</span>
  );

  // A note that has been opened stays mounted while another one is shown, so its latest
  // text (and anything still being saved) is there on coming back.
  return tabs
    .filter(({ note }) => note === lesson || visited.has(note.id))
    .map(({ note }) => (
      <div key={note.id} hidden={note.id !== (openId ?? lesson.id)} className="h-full min-h-0">
        <NoteWorkspace
          note={note}
          subtitle={note.classDate ? longDay(note.classDate) : undefined}
          // Times of day can't point into the video, so class notes have no moments.
          stamps={note === lesson ? stamps : null}
          onSeek={onSeek}
          onMoments={note === lesson ? onMoments : undefined}
          start={heading}
          end={end}
        />
      </div>
    ));
}
