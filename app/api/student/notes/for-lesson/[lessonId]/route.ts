import { fail, ok, withStudentNotes } from "@/lib/student-notes/api";
import { classNotesForLesson } from "@/lib/student-notes/queries";
import { parseNoteId } from "@/lib/student-notes/validation";

// "From your live class": the student's own class notes for the class this lesson is a recording of.
export async function GET(_request: Request, { params }: { params: Promise<{ lessonId: string }> }) {
  return withStudentNotes(async ({ supabase, notes }) => {
    const lessonId = parseNoteId((await params).lessonId);
    if (!lessonId) return fail("Lesson not found", 404);
    return ok({ notes: await classNotesForLesson(supabase, notes, lessonId) });
  });
}
