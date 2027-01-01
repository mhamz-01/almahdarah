import { formatVideoTime } from "@/lib/student-notes/format";

/** A slim timeline under the video with a dot for every moment in the student's notes. */
export function MomentBar({ moments, duration, onSeek }: { moments: number[]; duration: number | null; onSeek: (seconds: number) => void }) {
  if (!moments.length || !duration) return null;
  return (
    <div className="mt-3 flex items-center gap-3">
      <span className="text-[12.5px] whitespace-nowrap text-muted">Your notes</span>
      <div className="relative mx-2 h-6 flex-1">
        <span aria-hidden className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-surface-2" />
        {moments.map((seconds) => (
          <button
            key={seconds}
            type="button"
            title={formatVideoTime(seconds)}
            aria-label={`Go to your note at ${formatVideoTime(seconds)}`}
            onClick={() => onSeek(seconds)}
            style={{ left: `${Math.min(100, (seconds / duration) * 100)}%` }}
            className="group absolute top-0 flex h-6 w-6 -translate-x-1/2 items-center justify-center"
          >
            <span className="h-2.5 w-2.5 rounded-full bg-gold ring-2 ring-bg transition-transform group-hover:scale-140" />
          </button>
        ))}
      </div>
    </div>
  );
}
