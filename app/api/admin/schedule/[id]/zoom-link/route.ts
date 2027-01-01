import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { ADMIN_SESSION_COOKIE, isValidAdminSession } from "@/lib/admin-auth";
import { createSupabaseAdminClient } from "@/lib/supabase-admin";
import { parseZoomLink } from "@/lib/zoom-link";

// Sets a weekly class's Zoom link: { url }. An empty url removes it.
export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = (await cookies()).get(ADMIN_SESSION_COOKIE)?.value;
  if (!(await isValidAdminSession(session))) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const scheduleId = Number((await params).id);
  if (!Number.isInteger(scheduleId)) return NextResponse.json({ ok: false, error: "Class not found" }, { status: 404 });

  const body = (await request.json().catch(() => null)) as { url?: unknown } | null;
  const link = parseZoomLink(body?.url);
  if (!link.ok) return NextResponse.json({ ok: false, error: link.error }, { status: 400 });

  const table = createSupabaseAdminClient().from("class_zoom_links");
  const { error } = link.value
    ? await table.upsert({ schedule_id: scheduleId, url: link.value, updated_at: new Date().toISOString() })
    : await table.delete().eq("schedule_id", scheduleId);
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });

  return NextResponse.json({ ok: true, url: link.value });
}
