"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { AddClassModal } from "@/components/admin/schedule/add-class-modal";
import { ZoomLinkField } from "@/components/admin/schedule/zoom-link-field";
import { WeekStrip, type LessonOption } from "@/components/admin/schedule/week-strip";
import { saveZoomLink } from "@/lib/admin/zoom-link-client";
import type { AdminClassDay } from "@/lib/admin/schedule-week";
import type { ClassScheduleRow, CourseRow } from "@/lib/types";

interface ScheduleAdminPanelProps {
  schedule: ClassScheduleRow[];
  loadError: string | null;
  courses: Pick<CourseRow, "id" | "title">[];
  /** Course guessed from the class name, for rows with no course set. */
  guessedCourse: Record<number, number | null>;
  days: AdminClassDay[];
  mondays: string[];
  currentMonday: string;
  todayIso: string;
  lessonsByCourse: Record<number, LessonOption[]>;
  initialZoomLinks: Record<number, string>;
}

const inputClasses =
  "h-10 rounded-lg border-[1.5px] border-border-strong bg-bg px-3 text-[13.5px] text-ink transition-colors focus:border-primary focus:shadow-[0_0_0_4px_rgba(17,130,163,0.16)] focus:outline-none";

type Draft = Pick<ClassScheduleRow, "subject" | "start_time" | "duration" | "teacher" | "note" | "course_id">;

function draftFrom(slot: ClassScheduleRow): Draft {
  return {
    subject: slot.subject,
    start_time: slot.start_time,
    duration: slot.duration,
    teacher: slot.teacher,
    note: slot.note,
    course_id: slot.course_id,
  };
}

export function ScheduleAdminPanel({
  schedule: initialSchedule,
  loadError,
  courses,
  guessedCourse,
  days,
  mondays,
  currentMonday,
  todayIso,
  lessonsByCourse,
  initialZoomLinks,
}: ScheduleAdminPanelProps) {
  const [schedule, setSchedule] = useState(initialSchedule);
  const [selectedId, setSelectedId] = useState<number | null>(initialSchedule[0]?.id ?? null);
  const selected = schedule.find((s) => s.id === selectedId) ?? schedule[0] ?? null;
  const [draft, setDraft] = useState<Draft | null>(selected ? draftFrom(selected) : null);
  const [zoomLinks, setZoomLinks] = useState(initialZoomLinks);
  const [zoomDraft, setZoomDraft] = useState(selected ? (initialZoomLinks[selected.id] ?? "") : "");
  const [saving, setSaving] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [addOpen, setAddOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ClassScheduleRow | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  function selectSlot(slot: ClassScheduleRow) {
    setSelectedId(slot.id);
    setDraft(draftFrom(slot));
    setZoomDraft(zoomLinks[slot.id] ?? "");
    setJustSaved(false);
    setError(null);
  }

  function updateDraft(patch: Partial<Draft>) {
    setDraft((prev) => (prev ? { ...prev, ...patch } : prev));
    setJustSaved(false);
  }

  async function save() {
    if (!selected || !draft) return;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/schedule/${selected.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
      });
      const json = (await res.json()) as { ok: boolean; slot?: ClassScheduleRow; error?: string };
      if (!res.ok || !json.ok || !json.slot) throw new Error(json.error ?? "Request failed");
      const savedSlot = json.slot;
      setSchedule((prev) => prev.map((s) => (s.id === savedSlot.id ? savedSlot : s)));
      if (zoomDraft.trim() !== (zoomLinks[selected.id] ?? "")) {
        const url = await saveZoomLink(selected.id, zoomDraft);
        setZoomLinks((prev) => ({ ...prev, [selected.id]: url }));
        setZoomDraft(url);
      }
      setJustSaved(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't save this change");
    } finally {
      setSaving(false);
    }
  }

  function handleCreated(slot: ClassScheduleRow) {
    setSchedule((prev) => [...prev, slot].sort((a, b) => a.sort_order - b.sort_order));
    selectSlot(slot);
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setDeleting(true);
    setDeleteError(null);
    try {
      const res = await fetch(`/api/admin/schedule/${target.id}`, { method: "DELETE" });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) throw new Error(json.error ?? "Request failed");
      setSchedule((prev) => prev.filter((s) => s.id !== target.id));
      setDeleteTarget(null);
      if (selectedId === target.id) setSelectedId(null);
    } catch (e) {
      setDeleteError(e instanceof Error ? e.message : "Couldn't remove this class");
    } finally {
      setDeleting(false);
    }
  }

  const takenDays = schedule.map((s) => s.day);
  const thisWeek = days.slice(Math.max(mondays.indexOf(currentMonday), 0) * 5).slice(0, 5);
  const runningThisWeek = thisWeek.filter((d) => d.state !== "no_class" && d.state !== "cancelled").length;
  const cancelledThisWeek = thisWeek.filter((d) => d.state === "cancelled").length;
  const courseTitle = (id: number | null | undefined) => courses.find((c) => c.id === id)?.title ?? null;

  const header = (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="font-display text-[24px] tracking-[-0.01em] text-ink uppercase">Class schedule</h1>
        {schedule.length > 0 && (
          <p className="mt-1 text-[14px] text-muted">
            {schedule.length} {schedule.length === 1 ? "class" : "classes"} on the timetable · this week {runningThisWeek} running
            {cancelledThisWeek ? `, ${cancelledThisWeek} cancelled` : ""}
          </p>
        )}
      </div>
      <button
        type="button"
        onClick={() => setAddOpen(true)}
        className="flex h-11 items-center rounded-full bg-primary px-5 text-[13.5px] font-bold text-white transition-colors hover:brightness-[1.07]"
      >
        + Add class
      </button>
    </div>
  );

  const deleteDialog = (
    <Dialog open={deleteTarget !== null} onOpenChange={(open) => !open && !deleting && setDeleteTarget(null)}>
      <DialogContent>
        {deleteTarget && (
          <div>
            <DialogTitle>Remove {deleteTarget.day}&apos;s class from the timetable?</DialogTitle>
            <DialogDescription>
              {deleteTarget.subject} will no longer run or count towards streaks. To skip just one day, cancel that date in
              the week view instead.
            </DialogDescription>
            {deleteError && <p className="mt-3 text-[12.5px] font-semibold text-red-600">{deleteError}</p>}
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                className="flex h-10 items-center rounded-full border-[1.5px] border-border-strong bg-surface px-4 text-[13px] font-bold text-text transition-colors hover:border-primary disabled:opacity-60"
              >
                Keep it
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                disabled={deleting}
                className="flex h-10 items-center rounded-full bg-red-600 px-4 text-[13px] font-bold text-white transition-colors hover:brightness-[1.07] disabled:opacity-60"
              >
                {deleting ? "Removing…" : "Remove class"}
              </button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );

  if (!selected || !draft) {
    return (
      <div>
        {header}
        {loadError ? (
          <p className="mt-4 rounded-xl border border-red-600/30 bg-red-600/10 px-4 py-3 text-sm text-red-600">
            Couldn&apos;t load the schedule: {loadError}
          </p>
        ) : (
          <p className="mt-4 text-muted">No classes scheduled yet. Add the first one to build the weekly timetable.</p>
        )}
        <AddClassModal open={addOpen} onOpenChange={setAddOpen} takenDays={takenDays} onCreated={handleCreated} />
      </div>
    );
  }

  const guessedForSelected = guessedCourse[selected.id] ?? null;

  return (
    <div>
      {header}

      {loadError && (
        <p className="mt-4 rounded-xl border border-red-600/30 bg-red-600/10 px-4 py-3 text-sm text-red-600">
          Couldn&apos;t load the schedule: {loadError}
        </p>
      )}

      <WeekStrip initialDays={days} mondays={mondays} currentMonday={currentMonday} todayIso={todayIso} lessonsByCourse={lessonsByCourse} />

      <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_340px] lg:items-start">
        <div className="overflow-hidden rounded-[16px] border border-border bg-surface">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border px-4 py-3.5">
            <h2 className="text-[15px] font-bold text-ink">Weekly timetable</h2>
            <span className="text-[12.5px] text-muted">Repeats every week</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-[13.5px]">
              <thead>
                <tr className="border-b border-border text-[11px] font-bold tracking-[0.06em] text-muted uppercase">
                  <th className="px-4 py-3">Day</th>
                  <th className="px-4 py-3">Class</th>
                  <th className="px-4 py-3">Time</th>
                  <th className="px-4 py-3">Teacher</th>
                  <th className="px-4 py-3">Recordings from</th>
                </tr>
              </thead>
              <tbody>
                {schedule.map((slot) => {
                  const active = slot.id === selected.id;
                  const course = courseTitle(slot.course_id ?? guessedCourse[slot.id]);
                  return (
                    <tr
                      key={slot.id}
                      onClick={() => selectSlot(slot)}
                      className={`cursor-pointer border-b border-border transition-colors last:border-0 ${active ? "bg-primary/8" : "hover:bg-surface-2"}`}
                    >
                      <td className="px-4 py-3.5 font-bold text-ink">{slot.day}</td>
                      <td className="px-4 py-3.5">
                        <span className="flex items-center gap-2.5">
                          <span className="h-[26px] w-[5px] shrink-0 rounded" style={{ background: slot.color }} />
                          <span className="font-semibold text-ink">{slot.subject}</span>
                        </span>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-[12.5px] text-text">{slot.start_time}</td>
                      <td className="px-4 py-3.5 text-text">{slot.teacher}</td>
                      <td className="px-4 py-3.5 text-[12.5px] text-text">
                        {course ?? <span className="font-semibold text-gold-ink">Not set</span>}
                        {course && !slot.course_id && <span className="text-muted"> (auto)</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex flex-col gap-3 rounded-[16px] border border-border bg-surface p-5 lg:sticky lg:top-[90px]">
          <div className="text-[12px] font-bold tracking-[0.08em] text-muted uppercase">Edit {selected.day}</div>

          <label className="flex flex-col gap-1.5">
            <span className="text-[12px] font-bold text-ink">Class / subject</span>
            <input value={draft.subject} onChange={(e) => updateDraft({ subject: e.target.value })} type="text" className={inputClasses} />
          </label>

          <div className="grid grid-cols-2 gap-2.5">
            <label className="flex flex-col gap-1.5">
              <span className="text-[12px] font-bold text-ink">Start time</span>
              <input value={draft.start_time} onChange={(e) => updateDraft({ start_time: e.target.value })} type="text" placeholder="5:00 PM" className={inputClasses} />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-[12px] font-bold text-ink">Duration</span>
              <input value={draft.duration} onChange={(e) => updateDraft({ duration: e.target.value })} type="text" placeholder="60 min" className={inputClasses} />
            </label>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="text-[12px] font-bold text-ink">Teacher</span>
            <input value={draft.teacher} onChange={(e) => updateDraft({ teacher: e.target.value })} type="text" className={inputClasses} />
          </label>

          <ZoomLinkField
            value={zoomDraft}
            startTime={draft.start_time}
            onChange={(url) => {
              setZoomDraft(url);
              setJustSaved(false);
            }}
            inputClassName={inputClasses}
          />

          <label className="flex flex-col gap-1.5">
            <span className="text-[12px] font-bold text-ink">Recordings come from</span>
            <select
              value={draft.course_id === null ? "" : String(draft.course_id)}
              onChange={(e) => updateDraft({ course_id: e.target.value ? Number(e.target.value) : null })}
              className={inputClasses}
            >
              <option value="">{guessedForSelected ? `Auto: ${courseTitle(guessedForSelected)}` : "Auto (no match found)"}</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
            <span className="text-[11.5px] leading-[1.45] text-muted">
              New videos in this course are linked to missed classes automatically, so students can catch up.
            </span>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-[12px] font-bold text-ink">Note to students</span>
            <textarea
              value={draft.note}
              onChange={(e) => updateDraft({ note: e.target.value })}
              rows={2}
              placeholder="Optional"
              className="resize-y rounded-lg border-[1.5px] border-border-strong bg-bg px-3 py-2 text-[13px] text-ink transition-colors focus:border-primary focus:outline-none"
            />
          </label>

          {error && <p className="text-[12.5px] font-semibold text-red-600">{error}</p>}

          <button
            type="button"
            onClick={save}
            disabled={saving}
            className="h-[42px] w-full rounded-lg bg-green text-[13.5px] font-bold text-white transition-colors hover:brightness-[1.05] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? "Saving…" : justSaved ? "✓ Saved" : "Save timetable"}
          </button>

          <button
            type="button"
            onClick={() => setDeleteTarget(selected)}
            className="h-10 w-full rounded-lg border-[1.5px] border-red-600/30 bg-red-600/10 text-[13px] font-bold text-red-600 transition-colors hover:border-red-600/50"
          >
            Remove from timetable
          </button>
        </div>
      </div>

      <AddClassModal open={addOpen} onOpenChange={setAddOpen} takenDays={takenDays} onCreated={handleCreated} />
      {deleteDialog}
    </div>
  );
}
