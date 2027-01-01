import { NextResponse } from "next/server";
import { countsAsPresent, joinPhase } from "@/lib/class-time";
import { getStudentSession } from "@/lib/get-student-session";
import { markPresent } from "@/lib/mark-present";
import { loadTodayClass } from "@/lib/student-notes/today-class";
import { createSupabaseAdminClient } from "@/lib/supabase-admin";

// "Join Zoom": marks the student present during class time, then sends them to Zoom.
// The link only ever leaves the server here, so it can't be used before the class opens.
export async function POST(req: Request) {
  const goTo = (path: string) => NextResponse.redirect(new URL(path, req.url), 303);

  const session = await getStudentSession();
  if (!session) return goTo("/student/login");

  const today = await loadTodayClass();
  const now = Date.now();
  if (!today?.zoomUrl || joinPhase(today.window, now) !== "open") return goTo("/student/attendance");

  if (countsAsPresent(today.window, now)) {
    const error = await markPresent(createSupabaseAdminClient(), session.studentId, today.date);
    // Being in class matters more: they can still press "Mark me present".
    if (error) console.error("Couldn't mark attendance on joining:", error);
  }
  return NextResponse.redirect(today.zoomUrl, 303);
}
