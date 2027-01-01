// Saves a note while it is being written. Plain TypeScript: everything it touches
// (server, browser storage, other tabs, the screen) is passed in, so the rules can be
// tested without a browser.
//
//   change() → kept in this browser at once → sent a second after typing stops
//
//   One save at a time. Offline or server trouble: try again, waiting longer each time.
//   Someone else saved first: stop, and let the student choose which copy to keep.

import type { SaveResult } from "@/lib/student-notes/client";
import { sameContent } from "@/lib/student-notes/doc";
import type { DraftStore } from "@/lib/student-notes/drafts";
import type { NoteChanges, NoteRecord } from "@/lib/student-notes/types";

export type SaveStatus = "saved" | "saving" | "retrying" | "conflict" | "failed";

export interface SaverState {
  status: SaveStatus;
  /** Why it failed, when trying again won't help. */
  message: string | null;
  /** The other copy, while the student has to choose. */
  conflict: NoteRecord | null;
}

export interface NoteSaverDeps {
  save: (id: number, changes: NoteChanges, baseVersion: number, keepalive?: boolean) => Promise<SaveResult>;
  drafts: DraftStore;
  onState: (state: SaverState) => void;
  /** Show this copy in the editor (it came from another tab or device). */
  onReplace: (note: NoteRecord) => void;
  /** Tell the other tabs. */
  announce: (note: NoteRecord) => void;
  delayMs?: number;
}

const DELAY_MS = 1000;
const RETRY_MS = [3000, 6000, 15000, 30000];

function contains(note: NoteRecord, changes: NoteChanges): boolean {
  return (
    (changes.title === undefined || changes.title.trim() === note.title) &&
    (changes.doc === undefined || sameContent(changes.doc, note.doc))
  );
}

export class NoteSaver {
  private version: number;
  private pending: NoteChanges | null = null;
  private sending: NoteChanges | null = null;
  private conflict: NoteRecord | null = null;
  private failures = 0;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private closed = false;
  private active: Promise<void> = Promise.resolve();

  constructor(
    private readonly note: NoteRecord,
    private readonly deps: NoteSaverDeps,
  ) {
    this.version = note.version;
  }

  /** Picks up writing that never reached the server. Returns the note as it should be shown. */
  restore(): NoteRecord {
    const draft = this.deps.drafts.read(this.note.id);
    if (!draft) return this.note;
    if (contains(this.note, draft.changes)) {
      this.deps.drafts.clear(this.note.id);
      return this.note;
    }
    this.pending = draft.changes;
    if (draft.baseVersion === this.note.version) this.schedule(0);
    else this.raiseConflict(this.note);
    return { ...this.note, ...draft.changes };
  }

  change(changes: NoteChanges): void {
    this.pending = { ...this.pending, ...changes };
    this.keepDraft();
    if (this.conflict) return;
    this.emit("saving");
    if (!this.sending) this.schedule(this.deps.delayMs ?? DELAY_MS);
  }

  /** Save now: the page is being hidden or closed. */
  flush(keepalive = false): void {
    if (this.pending && !this.sending && !this.conflict) this.start(keepalive);
  }

  /** Another tab or device has a newer copy. Ignored while there is unsaved writing here. */
  receive(note: NoteRecord): void {
    if (this.closed || note.version <= this.version || this.pending || this.sending) return;
    this.version = note.version;
    this.deps.onReplace(note);
  }

  resolve(keep: "mine" | "theirs"): void {
    const theirs = this.conflict;
    if (!theirs) return;
    this.conflict = null;
    this.version = theirs.version;
    if (keep === "mine") {
      this.keepDraft();
      this.start();
      return;
    }
    this.pending = null;
    this.deps.drafts.clear(this.note.id);
    this.deps.onReplace(theirs);
    this.emit("saved");
  }

  /** Sends what is left, then goes quiet. Resolves when the last save has been answered. */
  close(): Promise<void> {
    this.flush(true);
    this.closed = true;
    if (this.timer) clearTimeout(this.timer);
    return this.active;
  }

  private start(keepalive = false): void {
    this.active = this.send(keepalive);
  }

  private schedule(ms: number): void {
    if (this.timer) clearTimeout(this.timer);
    if (!this.closed) this.timer = setTimeout(() => this.start(), ms);
  }

  private async send(keepalive = false): Promise<void> {
    if (!this.pending || this.sending || this.conflict) return;
    if (this.timer) clearTimeout(this.timer);
    const changes = this.pending;
    this.sending = changes;
    this.pending = null;
    if (this.failures === 0) this.emit("saving");

    let result: SaveResult;
    try {
      result = await this.deps.save(this.note.id, changes, this.version, keepalive);
    } catch {
      this.putBack(changes);
      this.emit("retrying");
      this.schedule(RETRY_MS[Math.min(this.failures++, RETRY_MS.length - 1)]);
      return;
    }

    this.failures = 0;
    // The save arrived earlier but its answer got lost: the server already has this text.
    if (result.type === "conflict" && contains(result.note, changes)) result = { type: "saved", note: result.note };

    if (result.type === "saved") {
      this.sending = null;
      this.version = result.note.version;
      this.deps.announce(result.note);
      if (this.pending) {
        this.keepDraft();
        if (this.closed) await this.send(true);
        else this.schedule(this.deps.delayMs ?? DELAY_MS);
      } else {
        this.deps.drafts.clear(this.note.id);
        this.emit("saved");
      }
      return;
    }

    this.putBack(changes);
    if (result.type === "conflict") this.raiseConflict(result.note);
    else this.emit("failed", result.message);
  }

  private raiseConflict(theirs: NoteRecord): void {
    this.conflict = theirs;
    this.emit("conflict");
  }

  private putBack(changes: NoteChanges): void {
    this.sending = null;
    this.pending = { ...changes, ...this.pending };
    this.keepDraft();
  }

  private keepDraft(): void {
    const changes = { ...this.sending, ...this.pending };
    this.deps.drafts.write(this.note.id, { baseVersion: this.version, changes });
  }

  private emit(status: SaveStatus, message: string | null = null): void {
    if (!this.closed) this.deps.onState({ status, message, conflict: this.conflict });
  }
}
