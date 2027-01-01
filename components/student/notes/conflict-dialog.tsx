import { NoteButton } from "@/components/student/notes/note-button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

export function ConflictDialog({ open, onChoose }: { open: boolean; onChoose: (keep: "mine" | "theirs") => void }) {
  return (
    <Dialog open={open}>
      <DialogContent showClose={false}>
        <DialogTitle className="normal-case">Which copy do you want to keep?</DialogTitle>
        <DialogDescription>
          This note was also changed on another device or tab. The copy you don&apos;t choose will be replaced.
        </DialogDescription>
        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-end">
          <NoteButton tone="outline" onClick={() => onChoose("theirs")}>
            Use the other copy
          </NoteButton>
          <NoteButton tone="primary" onClick={() => onChoose("mine")}>
            Keep what&apos;s on this screen
          </NoteButton>
        </div>
      </DialogContent>
    </Dialog>
  );
}
