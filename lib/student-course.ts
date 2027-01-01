// Everything a student page needs to play one course. Server-only (service role).

import { createNoteRepository } from "@/lib/student-notes/repository";
import type { createSupabaseAdminClient } from "@/lib/supabase-admin";
import type { CourseLessonRow, CourseRow, LessonNoteRow, LessonProgressRow } from "@/lib/types";

type Admin = ReturnType<typeof createSupabaseAdminClient>;

export interface StudentCourse {
  course: CourseRow;
  lessons: CourseLessonRow[];
  progress: LessonProgressRow[];
  /** Published lecture notes (Markdown), keyed by lesson id. */
  notes: Record<number, string>;
  /** Lessons the student has written their own notes for. */
  myNoteIds: number[];
  /** 0 when the course has no lessons yet. */
  initialLessonId: number;
}

/** `lessonParam` is the lesson's position in the course; without it, the first unfinished lesson opens. */
export async function loadStudentCourse(supabase: Admin, studentId: number, courseId: number, lessonParam?: string): Promise<StudentCourse | null> {
  const [courseRes, lessonsRes] = await Promise.all([
    supabase.from("courses").select("*").eq("id", courseId).eq("published", true).maybeSingle(),
    supabase.from("course_lessons").select("*").eq("course_id", courseId).order("position", { ascending: true }),
  ]);
  const course = courseRes.data as CourseRow | null;
  if (!course) return null;
  const lessons = (lessonsRes.data as CourseLessonRow[] | null) ?? [];
  if (!lessons.length) return { course, lessons, progress: [], notes: {}, myNoteIds: [], initialLessonId: 0 };

  const lessonIds = lessons.map((l) => l.id);
  const [progressRes, notesRes, myNoteIds] = await Promise.all([
    supabase.from("lesson_progress").select("*").eq("student_id", studentId).in("lesson_id", lessonIds),
    // Only the published copy — drafts are admin-only.
    supabase.from("lesson_notes").select("lesson_id, published_md").in("lesson_id", lessonIds).not("published_md", "is", null),
    // Only marks lessons in the list: the course must open even if notes can't be read.
    createNoteRepository(supabase, studentId).writtenLessonIds(lessonIds).catch(() => []),
  ]);
  const progress = (progressRes.data as LessonProgressRow[] | null) ?? [];
  const notes: Record<number, string> = {};
  for (const n of (notesRes.data as Pick<LessonNoteRow, "lesson_id" | "published_md">[] | null) ?? []) {
    if (n.published_md) notes[n.lesson_id] = n.published_md;
  }

  const done = new Set(progress.filter((p) => p.completed).map((p) => p.lesson_id));
  const initial = lessons.find((l) => String(l.position) === lessonParam) ?? lessons.find((l) => !done.has(l.id)) ?? lessons[0];
  return { course, lessons, progress, notes, myNoteIds, initialLessonId: initial.id };
}
