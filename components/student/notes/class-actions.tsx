import { JoinZoom } from "@/components/student/notes/join-zoom";
import { OpenNoteButton } from "@/components/student/notes/open-note-button";
import { NotesIcon } from "@/components/student/portal-icons";
import { loadTodayClass } from "@/lib/student-notes/today-class";

/**
 * "Join Zoom" and "Take class notes" for today's class; nothing when there is no class.
 * It loads its own data, so wrap it in <Suspense> and place it anywhere.
 */
export async function ClassActions({ onDark = false }: { onDark?: boolean }) {
  const today = await loadTodayClass();
  if (!today) return null;
  return (
    <div className="flex flex-wrap gap-2.5">
      {today.join && <JoinZoom join={today.join} tone={onDark ? "gold" : "primary"} />}
      <OpenNoteButton target={{ kind: "class" }} tone={onDark ? "onDark" : "outline"}>
        <NotesIcon />
        Take class notes
      </OpenNoteButton>
    </div>
  );
}
