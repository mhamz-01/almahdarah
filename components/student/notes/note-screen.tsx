"use client";

import { HeaderAction } from "@/components/student/notes/header-action";
import { JoinZoom } from "@/components/student/notes/join-zoom";
import { LazyNoteWorkspace } from "@/components/student/notes/lazy";
import { ChevronLeftIcon, FreeNoteIcon, LessonIcon, LiveClassIcon, SmallWindowIcon } from "@/components/student/portal-icons";
import { formatClockTime, longDay, NOTE_KIND_LABEL } from "@/lib/student-notes/format";
import type { JoinInfo, NoteRecord, StampSource } from "@/lib/student-notes/types";

const KIND = {
  class: { label: NOTE_KIND_LABEL.class, icon: <LiveClassIcon /> },
  lesson: { label: NOTE_KIND_LABEL.lesson, icon: <LessonIcon /> },
  free: { label: NOTE_KIND_LABEL.free, icon: <FreeNoteIcon /> },
};

const clock: StampSource = {
  read: () => {
    const now = new Date();
    return { unit: "clock", value: now.getTime(), label: formatClockTime(now) };
  },
};

interface NoteScreenProps {
  note: NoteRecord;
  /** The class is today: show the clock and the Zoom link. */
  live: boolean;
  join: JoinInfo | null;
  recordingHref: string | null;
  /** Opened as the narrow window beside Zoom. */
  small: boolean;
}

/** One note, filling the whole window. */
export function NoteScreen({ note, live, join, recordingHref, small }: NoteScreenProps) {
  function openSmallWindow() {
    const left = window.screen.availWidth - 460;
    window.open(`/student/notes/${note.id}?window=small`, `note-${note.id}`, `popup,width=460,height=${window.screen.availHeight},left=${left},top=0`);
  }

  return (
    <main className="h-dvh">
      <LazyNoteWorkspace
        key={note.id}
        note={note}
        variant="page"
        subtitle={note.classDate ? longDay(note.classDate) : undefined}
        stamps={live ? clock : null}
        name={KIND[note.kind]}
        start={!small && <HeaderAction label="Back to notes" icon={<ChevronLeftIcon />} words="never" href="/student/notes" />}
        end={
          !small && (
            <>
              {live && <HeaderAction label="Small window" icon={<SmallWindowIcon />} onClick={openSmallWindow} className="max-md:hidden" />}
              {recordingHref && <HeaderAction label="Watch recording" icon={<LessonIcon />} href={recordingHref} />}
              {join && <JoinZoom join={join} compact />}
            </>
          )
        }
      />
    </main>
  );
}
