import { fail, ok, withStudentNotes } from "@/lib/student-notes/api";
import { loadTodayClass } from "@/lib/student-notes/today-class";
import { validateNoteTarget } from "@/lib/student-notes/validation";

// Opens a note, creating it the first time: today's live class, a lesson, or a new free note.
export async function POST(request: Request) {
  return withStudentNotes(async ({ supabase, notes }) => {
    const target = validateNoteTarget(await request.json().catch(() => null));
    if (!target.ok) return fail(target.error, 400);

    switch (target.value.kind) {
      case "free":
        return ok({ note: await notes.createFree() });

      case "class": {
        const today = await loadTodayClass();
        if (!today) return fail("There is no class today", 404);
        return ok({ note: await notes.openClass(today.date, today.subject) });
      }

      case "lesson": {
        const { data: lesson } = await supabase
          .from("course_lessons")
          .select("id, title, course:courses!inner(published)")
          .eq("id", target.value.lessonId)
          .eq("course.published", true)
          .maybeSingle();
        if (!lesson) return fail("Lesson not found", 404);
        return ok({ note: await notes.openLesson(lesson.id, lesson.title) });
      }
    }
  });
}
