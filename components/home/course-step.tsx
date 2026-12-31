/** "2 / 6" with previous and next: where the visitor is, and how to move without guessing. */
export function CourseStep({ current, total, loop = false, onGo }: { current: number; total: number; loop?: boolean; onGo: (i: number) => void }) {
  const arrow =
    "flex size-11 flex-none cursor-pointer items-center justify-center rounded-full border border-border-strong text-ink transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-default disabled:opacity-35 disabled:hover:border-border-strong";

  return (
    <div className="flex items-center gap-3">
      <button type="button" aria-label="Previous course" disabled={!loop && current === 0} onClick={() => onGo(current - 1)} className={arrow}>
        <span aria-hidden>←</span>
      </button>
      <span className="min-w-[4ch] text-center font-mono text-[13px] text-text tabular-nums" aria-live="polite">
        {current + 1} / {total}
      </span>
      <button type="button" aria-label="Next course" disabled={!loop && current === total - 1} onClick={() => onGo(current + 1)} className={arrow}>
        <span aria-hidden>→</span>
      </button>
    </div>
  );
}
