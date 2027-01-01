import type { RefObject } from "react";

/** The box the YouTube player is placed in (see useLecturePlayer). */
export function LectureScreen({ hostRef }: { hostRef: RefObject<HTMLDivElement | null> }) {
  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-[14px] border border-border bg-black [&_iframe]:absolute [&_iframe]:inset-0 [&_iframe]:h-full [&_iframe]:w-full">
      <div ref={hostRef} className="absolute inset-0 [&>div]:h-full [&>div]:w-full" />
    </div>
  );
}
