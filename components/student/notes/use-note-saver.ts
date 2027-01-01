"use client";

import { useCallback, useEffect, useEffectEvent, useRef, useState } from "react";
import { fetchNote, saveNote } from "@/lib/student-notes/client";
import { browserDrafts } from "@/lib/student-notes/drafts";
import { NoteSaver, type SaverState } from "@/lib/student-notes/note-saver";
import { createTabSync } from "@/lib/student-notes/tab-sync";
import type { NoteChanges, NoteRecord } from "@/lib/student-notes/types";

/**
 * Connects a NoteSaver to the page: saves when the tab is hidden or closed, tries again
 * when the connection is back, and picks up changes made in other tabs and devices.
 * `onReplace` is called whenever the editor should show a different copy.
 */
export function useNoteSaver(note: NoteRecord, onReplace: (note: NoteRecord) => void) {
  const [state, setState] = useState<SaverState>({ status: "saved", message: null, conflict: null });
  const saverRef = useRef<NoteSaver | null>(null);
  const [initialNote] = useState(note);
  const replace = useEffectEvent(onReplace);

  useEffect(() => {
    const sync = createTabSync(initialNote.id, (n) => saver.receive(n));
    const saver = new NoteSaver(initialNote, {
      save: saveNote,
      drafts: browserDrafts,
      onState: setState,
      onReplace: (n) => replace(n),
      announce: sync.announce,
    });
    saverRef.current = saver;
    const restored = saver.restore();
    if (restored !== initialNote) replace(restored);

    const onVisibility = () => {
      if (document.visibilityState === "hidden") saver.flush(true);
      // Written on another device meanwhile? If this check fails, the next save finds out.
      else fetchNote(initialNote.id).then((n) => saver.receive(n), () => {});
    };
    const onPageHide = () => saver.flush(true);
    const onOnline = () => saver.flush();
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", onPageHide);
    window.addEventListener("online", onOnline);

    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", onPageHide);
      window.removeEventListener("online", onOnline);
      // The other tabs still hear about the last save.
      void saver.close().finally(sync.close);
      saverRef.current = null;
    };
  }, [initialNote]);

  const change = useCallback((changes: NoteChanges) => saverRef.current?.change(changes), []);
  const resolve = useCallback((keep: "mine" | "theirs") => saverRef.current?.resolve(keep), []);
  return { state, change, resolve };
}
