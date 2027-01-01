import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { StudyView } from "@/components/student/lecture/study-view";
import { getStudentSession } from "@/lib/get-student-session";
import { loadStudentCourse } from "@/lib/student-course";
import { createSupabaseAdminClient } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Study view" };

// ?lesson=<position>&t=<seconds>
export default async function StudyPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ lesson?: string; t?: string }>;
}) {
  const session = await getStudentSession();
  if (!session) redirect("/student/login");

  const courseId = Number((await params).id);
  if (!Number.isInteger(courseId)) notFound();
  const { lesson, t } = await searchParams;
  const data = await loadStudentCourse(createSupabaseAdminClient(), session.studentId, courseId, lesson);
  if (!data?.lessons.length) notFound();

  const seconds = Number(t);
  return <StudyView {...data} startSeconds={Number.isInteger(seconds) && seconds > 0 ? seconds : undefined} />;
}
