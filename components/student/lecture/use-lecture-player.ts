"use client";

// Plays a course's lessons in one YouTube player and remembers the student's place.
// Used by the course page and the study view.

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { formatVideoTime } from "@/lib/student-notes/format";
import type { StampSource } from "@/lib/student-notes/types";
import type { CourseLessonRow, LessonProgressRow } from "@/lib/types";
import { loadYouTubeApi, type YTPlayer } from "@/lib/youtube-iframe";

// Player states from the IFrame API.
const STATE_ENDED = 0;
const STATE_PLAYING = 1;
const STATE_PAUSED = 2;
const STATE_BUFFERING = 3;

// Tells the student's other tabs that a lecture has started here, so they pause.
const PLAYING_CHANNEL = "almahdrah-lecture-playing";

interface LecturePlayerOptions {
  lessons: CourseLessonRow[];
  progress: LessonProgressRow[];
  initialLessonId: number;
  /** Start the first lesson here instead of where the student left off. */
  startSeconds?: number;
  /** Go to the next lesson when one ends. Off while writing, so the notes don't change mid-sentence. */
  autoAdvance?: boolean;
}

export function useLecturePlayer({ lessons, progress, initialLessonId, startSeconds, autoAdvance = true }: LecturePlayerOptions) {
  const [currentId, setCurrentId] = useState(initialLessonId);
  const [done, setDone] = useState(() => new Set(progress.filter((p) => p.completed).map((p) => p.lesson_id)));
  const positions = useRef(new Map(progress.map((p) => [p.lesson_id, p.last_position_seconds])));

  const hostRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YTPlayer | null>(null);
  const readyRef = useRef(false);
  const playingRef = useRef(false);
  // True once the video has played since the last save. A tab that is only sitting
  // open has nothing to save, so it can't overwrite progress made in another tab.
  const unsavedRef = useRef(false);
  const currentIdRef = useRef(currentId);
  const lessonsRef = useRef(lessons);
  const startSecondsRef = useRef(startSeconds);

  const autoAdvanceRef = useRef(autoAdvance);
  useEffect(() => {
    autoAdvanceRef.current = autoAdvance;
  }, [autoAdvance]);

  const save = useCallback((lessonId: number, completed = false, keepalive = false) => {
    if (!unsavedRef.current && !completed) return;
    unsavedRef.current = playingRef.current;
    const position = playerRef.current && readyRef.current ? Math.floor(playerRef.current.getCurrentTime()) : 0;
    const duration = playerRef.current && readyRef.current ? Math.floor(playerRef.current.getDuration?.() ?? 0) : 0;
    // After finishing, restart from the top next time.
    const stored = completed ? 0 : position;
    positions.current.set(lessonId, stored);
    void fetch("/api/student/courses/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lessonId, position: stored, completed, duration }),
      keepalive,
    })
      .then((res) => {
        if (!res.ok) throw new Error("Progress not saved");
      })
      .catch(() => {
        // Still the same lesson: let the next pause, hide or close try again.
        if (currentIdRef.current === lessonId) unsavedRef.current = true;
      });
  }, []);

  const selectLesson = useCallback((id: number) => {
    const lesson = lessonsRef.current.find((l) => l.id === id);
    if (!lesson) return;
    if (id !== currentIdRef.current) save(currentIdRef.current);
    currentIdRef.current = id;
    playingRef.current = false;
    unsavedRef.current = false;
    setCurrentId(id);
    const url = new URL(window.location.href);
    url.searchParams.set("lesson", String(lesson.position));
    url.searchParams.delete("t");
    window.history.replaceState(null, "", url);
    if (playerRef.current && readyRef.current) {
      playerRef.current.loadVideoById({
        videoId: lesson.youtube_video_id,
        startSeconds: positions.current.get(id) ?? 0,
      });
    }
  }, [save]);

  // Create the player once.
  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setInterval> | null = null;
    const channel = typeof BroadcastChannel === "undefined" ? null : new BroadcastChannel(PLAYING_CHANNEL);
    if (channel) {
      channel.onmessage = () => {
        const player = playerRef.current;
        if (!player || !readyRef.current) return;
        const state = player.getPlayerState();
        // Pausing also saves this tab's position (see onStateChange).
        if (state === STATE_PLAYING || state === STATE_BUFFERING) player.pauseVideo();
      };
    }
    const startLesson = lessonsRef.current.find((l) => l.id === currentIdRef.current)!;

    void loadYouTubeApi().then((YT) => {
      if (cancelled || !hostRef.current) return;
      const mount = document.createElement("div");
      hostRef.current.appendChild(mount);
      playerRef.current = new YT.Player(mount, {
        videoId: startLesson.youtube_video_id,
        playerVars: {
          rel: 0,
          modestbranding: 1,
          playsinline: 1,
          start: startSecondsRef.current ?? positions.current.get(startLesson.id) ?? 0,
        },
        events: {
          onReady: () => {
            readyRef.current = true;
          },
          onStateChange: (e) => {
            const id = currentIdRef.current;
            playingRef.current = e.data === STATE_PLAYING;
            if (e.data === STATE_PLAYING) {
              unsavedRef.current = true;
              channel?.postMessage("playing");
              if (!timer) timer = setInterval(() => save(id), 10000);
              return;
            }
            if (timer) {
              clearInterval(timer);
              timer = null;
            }
            if (e.data === STATE_PAUSED) save(id);
            if (e.data === STATE_ENDED) {
              save(id, true);
              setDone((prev) => new Set(prev).add(id));
              const list = lessonsRef.current;
              const next = list[list.findIndex((l) => l.id === id) + 1];
              if (next && autoAdvanceRef.current) selectLesson(next.id);
            }
          },
        },
      });
    });

    const onHide = () => {
      if (document.visibilityState === "hidden" && readyRef.current) save(currentIdRef.current, false, true);
    };
    document.addEventListener("visibilitychange", onHide);

    return () => {
      cancelled = true;
      channel?.close();
      if (timer) clearInterval(timer);
      document.removeEventListener("visibilitychange", onHide);
      if (readyRef.current) save(currentIdRef.current, false, true);
      playerRef.current?.destroy();
      playerRef.current = null;
      readyRef.current = false;
    };
  }, [save, selectLesson]);

  const getTime = useCallback(() => (playerRef.current && readyRef.current ? Math.floor(playerRef.current.getCurrentTime()) : 0), []);

  const seekTo = useCallback((seconds: number) => {
    if (!playerRef.current || !readyRef.current) return;
    playerRef.current.seekTo(seconds, true);
    playerRef.current.playVideo();
  }, []);

  /** "Note this moment" for the video that is playing. */
  const stamps = useMemo<StampSource>(
    () => ({
      read: () => {
        const value = getTime();
        return { unit: "video", value, label: formatVideoTime(value) };
      },
    }),
    [getTime],
  );

  const index = Math.max(0, lessons.findIndex((l) => l.id === currentId));
  return {
    hostRef,
    current: lessons[index],
    index,
    previous: lessons[index - 1] ?? null,
    next: lessons[index + 1] ?? null,
    done,
    selectLesson,
    getTime,
    seekTo,
    stamps,
  };
}
