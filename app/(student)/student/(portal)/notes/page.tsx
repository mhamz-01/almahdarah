import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { NotesList } from "@/components/student/notes/notes-list";
import { NotesTableSkeleton, TodayClassSkeleton } from "@/components/student/notes/notes-skeletons";
import { OpenNoteButton } from "@/components/student/notes/open-note-button";
import { TodayClassCard } from "@/components/student/notes/today-class-card";
import { PlusIcon } from "@/components/student/portal-icons";
import { getStudentSession } from "@/lib/get-student-session";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Notes" };

// The heading shows at once; today's class and the list each stream in when they are ready.
export default async function StudentNotesPage() {
  const session = await getStudentSession();
  if (!session) redirect("/student/login");

  return (
    <div className="flex max-w-[1100px] flex-col gap-7">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-[clamp(28px,3.6vw,42px)] leading-none tracking-[-0.01em] text-ink uppercase">Notes</h1>
        <OpenNoteButton target={{ kind: "free" }}>
          <PlusIcon />
          New note
        </OpenNoteButton>
      </div>
      <Suspense fallback={<TodayClassSkeleton />}>
        <TodayClassCard />
      </Suspense>
      <Suspense fallback={<NotesTableSkeleton />}>
        <NotesList studentId={session.studentId} />
      </Suspense>
    </div>
  );
}
