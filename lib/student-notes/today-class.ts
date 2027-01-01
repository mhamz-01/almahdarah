// Today's class for the signed-in student pages: the timetable row, whether it is
// cancelled, and its Zoom link. "Today" is the same UTC date attendance uses.
// Server-only (service role).

import { cache } from "react";
import { classWindow, type ClassWindow } from "@/lib/class-time";
import type { JoinInfo } from "@/lib/student-notes/types";
import { slotOn } from "@/lib/students";
import { createSupabaseAdminClient } from "@/lib/supabase-admin";
import type { ClassScheduleRow } from "@/lib/types";
import { parseZoomLink } from "@/lib/zoom-link";

export interface TodayClass {
  date: string;
  subject: string;
  startTime: string;
  teacher: string;
  /** For the server only: pages get `join` instead. */
  zoomUrl: string | null;
  window: ClassWindow | null;
  /** Null when the class has no Zoom link. */
  join: JoinInfo | null;
}

/** Null when there is no class today, or it is cancelled. Loaded once per request. */
export const loadTodayClass = cache(async (): Promise<TodayClass | null> => {
  const supabase = createSupabaseAdminClient();
  const date = new Date().toISOString().slice(0, 10);
  const [scheduleRes, cancelRes, linksRes] = await Promise.all([
    supabase.from("class_schedule").select("*").order("sort_order", { ascending: true }),
    supabase.from("class_cancellations").select("id").eq("class_date", date).limit(1),
    // Missing table (migration not run) reads as "no links".
    supabase.from("class_zoom_links").select("schedule_id, url"),
  ]);

  const slot = slotOn((scheduleRes.data as ClassScheduleRow[] | null) ?? [], date);
  if (!slot || cancelRes.data?.length) return null;

  const link = parseZoomLink((linksRes.data ?? []).find((l) => l.schedule_id === slot.id)?.url);
  const zoomUrl = link.ok ? link.value : null;
  const window = classWindow(date, slot.start_time, slot.duration);
  return { date, subject: slot.subject, startTime: slot.start_time, teacher: slot.teacher, zoomUrl, window, join: zoomUrl ? { window, now: Date.now() } : null };
});
