"use client";

import { useState, type FormEvent } from "react";
import { NoteButton } from "@/components/student/notes/note-button";
import type { NoteAction } from "@/components/student/notes/notes-table";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { deleteNote, renameNote } from "@/lib/student-notes/client";
import { displayTitle, TITLE_MAX_LENGTH } from "@/lib/student-notes/format";
import type { NoteSummary } from "@/lib/student-notes/types";

export interface NoteDialogState {
  action: NoteAction;
  note: NoteSummary;
}

interface NoteDialogsProps {
  state: NoteDialogState;
  onClose: () => void;
  onRenamed: (id: number, title: string) => void;
  onDeleted: (id: number) => void;
}

/** Renaming a note, or asking before one is deleted. */
export function NoteDialogs({ state: { action, note }, onClose, onRenamed, onDeleted }: NoteDialogsProps) {
  const [title, setTitle] = useState(note.title);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      if (action === "rename") onRenamed(note.id, displayTitle((await renameNote(note.id, title)).title));
      else {
        await deleteNote(note.id);
        onDeleted(note.id);
      }
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setBusy(false);
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && !busy && onClose()}>
      <DialogContent>
        <form onSubmit={submit}>
          <DialogTitle className="pr-8 normal-case">{action === "rename" ? "Rename note" : "Delete this note?"}</DialogTitle>
          <DialogDescription>
            {action === "rename" ? "Choose a name you will recognise later." : `“${note.title}” will be gone for good. This can't be undone.`}
          </DialogDescription>
          {action === "rename" && (
            <input
              autoFocus
              dir="auto"
              aria-label="Name"
              maxLength={TITLE_MAX_LENGTH}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-5 h-12 w-full rounded-xl border-[1.5px] border-border-strong bg-surface px-4 text-[16px] text-ink outline-none focus:border-primary"
            />
          )}
          {error && <p role="alert" className="mt-3 text-[13.5px] font-medium text-red-600">{error}</p>}
          <div className="mt-6 flex justify-end gap-2.5">
            <NoteButton onClick={onClose} disabled={busy}>Cancel</NoteButton>
            <NoteButton type="submit" tone={action === "rename" ? "primary" : "danger"} disabled={busy}>
              {action === "rename" ? (busy ? "Saving…" : "Save") : busy ? "Deleting…" : "Delete"}
            </NoteButton>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
