// Shared wrapper for the notes API routes: signs the student in, hands the route a
// repository bound to them, and turns unexpected errors into a clean answer.

import { NextResponse } from "next/server";
import { getStudentSession } from "@/lib/get-student-session";
import { createNoteRepository, NotesNotReadyError, type NoteRepository } from "@/lib/student-notes/repository";
import { createSupabaseAdminClient } from "@/lib/supabase-admin";

interface NotesContext {
  supabase: ReturnType<typeof createSupabaseAdminClient>;
  notes: NoteRepository;
}

export const fail = (error: string, status: number, extra: object = {}) => NextResponse.json({ ok: false, error, ...extra }, { status });
export const ok = (body: object = {}) => NextResponse.json({ ok: true, ...body });

export async function withStudentNotes(handler: (ctx: NotesContext) => Promise<NextResponse>): Promise<NextResponse> {
  const session = await getStudentSession();
  if (!session) return fail("Unauthorized", 401);
  try {
    const supabase = createSupabaseAdminClient();
    return await handler({ supabase, notes: createNoteRepository(supabase, session.studentId) });
  } catch (e) {
    if (e instanceof NotesNotReadyError) return fail(e.message, 503);
    console.error("[student-notes]", e);
    return fail("Something went wrong. Please try again.", 500);
  }
}
