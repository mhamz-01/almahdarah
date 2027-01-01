import { weekdayOf } from "@/lib/students";
import type { createSupabaseAdminClient } from "@/lib/supabase-admin";

/** Marks a student present for a class. Doing it twice changes nothing. Returns the error, if any. Server-only. */
export async function markPresent(supabase: ReturnType<typeof createSupabaseAdminClient>, studentId: number, classDate: string): Promise<string | null> {
  const { error } = await supabase
    .from("attendance")
    .upsert({ student_id: studentId, class_date: classDate, day: weekdayOf(classDate), status: "present" }, { onConflict: "student_id,class_date" });
  return error?.message ?? null;
}
