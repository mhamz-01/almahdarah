import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { NoteScreen } from "@/components/student/notes/note-screen";
import { getStudentSession } from "@/lib/get-student-session";
import { recordingHrefFor } from "@/lib/student-notes/queries";
import { createNoteRepository } from "@/lib/student-notes/repository";
import { loadTodayClass } from "@/lib/student-notes/today-class";
import { parseNoteId } from "@/lib/student-notes/validation";
import { createSupabaseAdminClient } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Note" };

// ?window=small is the narrow window kept beside Zoom.
export default async function NotePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ window?: string }> }) {
  const session = await getStudentSession();
  if (!session) redirect("/student/login");

  const id = parseNoteId((await params).id);
  const supabase = createSupabaseAdminClient();
  const note = id && (await createNoteRepository(supabase, session.studentId).get(id));
  if (!note) notFound();

  const [today, recordingHref] = note.kind === "class" ? await Promise.all([loadTodayClass(), recordingHrefFor(supabase, note)]) : [null, null];
  const live = today !== null && today.date === note.classDate;
  return (
    <NoteScreen note={note} live={live} join={live ? today.join : null} recordingHref={recordingHref} small={(await searchParams).window === "small"} />
  );
}
