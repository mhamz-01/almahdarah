import { CheckIcon } from "@/components/student/portal-icons";
import type { SaverState, SaveStatus } from "@/lib/student-notes/note-saver";

const LABEL: Record<SaveStatus, { text: string; more?: string; className: string }> = {
  saved: { text: "Saved", className: "text-green" },
  saving: { text: "Saving…", className: "text-muted" },
  retrying: { text: "Not saved", more: ", retrying", className: "text-gold-ink" },
  conflict: { text: "Not saved", className: "text-gold-ink" },
  failed: { text: "Not saved", className: "text-red-600" },
};

export function SaveIndicator({ state, small = false }: { state: SaverState; small?: boolean }) {
  const { text, more, className } = LABEL[state.status];
  return (
    <span
      role="status"
      title={state.message ?? undefined}
      className={`flex items-center whitespace-nowrap ${small ? "gap-1 text-[12px] leading-4" : "gap-1.5 text-[13px]"} ${className}`}
    >
      {state.status === "saved" ? (
        <CheckIcon className={small ? "h-3.5 w-3.5" : "h-4 w-4"} />
      ) : (
        <span aria-hidden className={`mx-1 h-1.5 w-1.5 shrink-0 rounded-full bg-current ${state.status === "saving" ? "animate-pulse motion-reduce:animate-none" : ""}`} />
      )}
      <span>
        {text}
        {more && <span className="hidden @min-[440px]:inline">{more}</span>}
      </span>
    </span>
  );
}
