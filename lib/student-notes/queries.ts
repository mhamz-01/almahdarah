// Read models that combine notes with classes and recordings. Server-only.

import { loadClassCalendar } from "@/lib/class-calendar";
import { displayTitle, editedLabel } from "@/lib/student-notes/format";
import { studyHref } from "@/lib/student-notes/links";
import type { NoteRepository } from "@/lib/student-notes/repository";
import type { NoteRecord, NoteSummary } from "@/lib/student-notes/types";
import type { createSupabaseAdminClient } from "@/lib/supabase-admin";

type Admin = ReturnType<typeof createSupabaseAdminClient>;

/** class date → study view of its uploaded recording. */
async function recordingLinks(supabase: Admin, classDates: string[]): Promise<Map<string, { href: string; lessonId: number }>> {
  const links = new Map<string, { href: string; lessonId: number }>();
  if (!classDates.length) return links;
  const wanted = new Set(classDates);
  const calendar = await loadClassCalendar(supabase, [...classDates].sort()[0]);
  for (const recording of calendar.recordings) {
    const lesson = calendar.lessons.get(recording.lesson_id);
    if (lesson && wanted.has(recording.class_date)) {
      links.set(recording.class_date, { href: studyHref(lesson.course_id, lesson.position), lessonId: lesson.id });
    }
  }
  return links;
}

export async function listNoteSummaries(supabase: Admin, notes: NoteRepository, now = new Date()): Promise<NoteSummary[]> {
  const rows = await notes.list();
  const recordings = await recordingLinks(supabase, rows.flatMap((r) => (r.kind === "class" && r.class_date ? [r.class_date] : [])));
  const todayIso = now.toISOString().slice(0, 10);

  return rows.map((r) => ({
    id: r.id,
    kind: r.kind,
    title: displayTitle(r.title),
    course: r.lesson?.course?.title ?? r.class_subject ?? "",
    updatedAt: r.updated_at,
    editedLabel: editedLabel(r.updated_at, todayIso),
    // A lesson note opens beside its lecture; if the lesson is gone, it opens on its own.
    href: r.lesson?.course ? studyHref(r.lesson.course.id, r.lesson.position) : `/student/notes/${r.id}`,
    recordingHref: (r.class_date && recordings.get(r.class_date)?.href) || null,
  }));
}

export async function recordingHrefFor(supabase: Admin, note: NoteRecord): Promise<string | null> {
  if (note.kind !== "class" || !note.classDate) return null;
  return (await recordingLinks(supabase, [note.classDate])).get(note.classDate)?.href ?? null;
}

/** The notes this student took in the live class(es) that this lesson is the recording of. */
export async function classNotesForLesson(supabase: Admin, notes: NoteRepository, lessonId: number): Promise<NoteRecord[]> {
  const recordings = await recordingLinks(supabase, await notes.classDates());
  return notes.classNotesOn([...recordings].filter(([, r]) => r.lessonId === lessonId).map(([date]) => date));
}
