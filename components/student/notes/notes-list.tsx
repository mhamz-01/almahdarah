import { NotesExplorer } from "@/components/student/notes/notes-explorer";
import { listNoteSummaries } from "@/lib/student-notes/queries";
import { createNoteRepository, NotesNotReadyError } from "@/lib/student-notes/repository";
import type { NoteSummary } from "@/lib/student-notes/types";
import { createSupabaseAdminClient } from "@/lib/supabase-admin";

async function load(studentId: number): Promise<NoteSummary[] | string> {
  const supabase = createSupabaseAdminClient();
  try {
    return await listNoteSummaries(supabase, createNoteRepository(supabase, studentId));
  } catch (e) {
    if (e instanceof NotesNotReadyError) return e.message;
    console.error("[student-notes]", e);
    return "Couldn't load your notes. Please refresh the page.";
  }
}

export async function NotesList({ studentId }: { studentId: number }) {
  const notes = await load(studentId);
  if (typeof notes === "string") {
    return <p role="alert" className="rounded-[14px] border border-border bg-surface px-6 py-8 text-[14.5px] text-text">{notes}</p>;
  }
  return <NotesExplorer initialNotes={notes} />;
}
