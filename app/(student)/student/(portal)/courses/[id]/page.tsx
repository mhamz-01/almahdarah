import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getStudentSession } from "@/lib/get-student-session";
import { loadStudentCourse } from "@/lib/student-course";
import { createSupabaseAdminClient } from "@/lib/supabase-admin";
import { CoursePlayer } from "@/components/student/course-player";

export const dynamic = "force-dynamic";

export default async function StudentCoursePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ lesson?: string }>;
}) {
  const session = await getStudentSession();
  if (!session) redirect("/student/login");

  const courseId = Number((await params).id);
  if (!Number.isInteger(courseId)) notFound();
  const data = await loadStudentCourse(createSupabaseAdminClient(), session.studentId, courseId, (await searchParams).lesson);
  if (!data) notFound();
  const { course, lessons } = data;

  return (
    <div className="max-w-[1200px]">
      <Link href="/student/courses" className="font-mono text-[11px] tracking-[0.2em] text-muted uppercase hover:text-ink">
        ← All courses
      </Link>
      <h1 className="mt-3.5 mb-1.5 font-display text-[clamp(24px,3vw,36px)] leading-none tracking-[-0.01em] text-ink uppercase">
        {course.title}
      </h1>
      {course.instructor && <p className="mb-6 font-mono text-[11px] text-muted">{course.instructor}</p>}

      {lessons.length === 0 ? (
        <p className="rounded-[14px] border border-border bg-surface px-6 py-8 text-[14px] text-text">
          This course has no lessons yet.
        </p>
      ) : (
        <CoursePlayer {...data} />
      )}
    </div>
  );
}
