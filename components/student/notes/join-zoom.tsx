"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { HeaderAction } from "@/components/student/notes/header-action";
import { NoteButton, type NoteButtonTone } from "@/components/student/notes/note-button";
import { VideoIcon } from "@/components/student/portal-icons";
import { joinPhase } from "@/lib/class-time";
import { formatClockTime } from "@/lib/student-notes/format";
import type { JoinInfo } from "@/lib/student-notes/types";

const CHECK_MS = 20_000;
const HOUR = 3_600_000;

/** The time now, often enough to open the button on the minute. Starts from the server's clock. */
function useNow(serverNow: number, next: number | undefined): { now: number; local: boolean } {
  const [state, setState] = useState({ now: serverNow, local: false });
  useEffect(() => {
    const wait = !state.local ? 0 : next && next > state.now ? Math.min(next - state.now, CHECK_MS) : CHECK_MS;
    const timer = setTimeout(() => setState({ now: Date.now(), local: true }), wait);
    return () => clearTimeout(timer);
  }, [state, next]);
  return state;
}

interface JoinZoomProps {
  join: JoinInfo;
  tone?: NoteButtonTone;
  /** The compact button in a note's header. */
  compact?: boolean;
}

/** Opens shortly before the class starts. Joining also marks the student present (see /api/student/class/join). */
export function JoinZoom({ join: { window: times, now: serverNow }, tone = "primary", compact = false }: JoinZoomProps) {
  const router = useRouter();
  const { now, local } = useNow(serverNow, times?.opensAt);
  const phase = joinPhase(times, now);
  if (phase === "over") return null;

  const early = times !== null && phase === "early";
  // The student's own time of day, known once the page runs in their browser.
  const opens = early && local ? formatClockTime(new Date(times.opensAt)) : "";
  const minutes = early ? Math.ceil((times.opensAt - now) / 60_000) : 0;
  const soon = early && times.opensAt - now <= HOUR;
  const label = !early ? "Join Zoom" : soon ? `Opens in ${minutes} min` : opens ? `Opens at ${opens}` : "Opens at class time";

  return (
    <form
      action="/api/student/class/join"
      method="post"
      target="_blank"
      rel="noopener"
      className="contents"
      // Show the attendance that joining has just marked.
      onSubmit={() => !compact && setTimeout(() => router.refresh(), 2500)}
    >
      {compact ? (
        <HeaderAction
          submit
          disabled={early}
          label={early ? `Zoom. ${label}` : label}
          text={!early ? label : soon ? `${minutes} min` : opens}
          icon={<VideoIcon />}
          tone={early ? "plain" : "primary"}
          words="always"
        />
      ) : (
        <NoteButton type="submit" tone={tone} disabled={early} title={times && !early ? "Joining before the class ends marks you present" : undefined}>
          <VideoIcon />
          {label}
        </NoteButton>
      )}
    </form>
  );
}
