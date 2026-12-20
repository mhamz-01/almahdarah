import { SkeletonBlock, SkeletonLine } from "@/components/ui/skeleton";

/* Placeholders the same size as what replaces them, so nothing jumps when the cards arrive. */

export function JourneySkeleton() {
  return (
    <div className="mt-9 lg:hidden" role="status" aria-label="Loading courses">
      <SkeletonLine className="w-44" />
      <SkeletonBlock className="mt-4 h-11 w-full" />
      <SkeletonBlock className="mt-4 h-[clamp(580px,80svh,680px)] w-full sm:mx-auto sm:w-[400px]" />
      <SkeletonBlock className="mx-auto mt-5 h-11 w-40" />
    </div>
  );
}

export function StageSkeleton() {
  return (
    <div className="mt-12 hidden lg:block" role="status" aria-label="Loading courses">
      <SkeletonLine className="w-48" />
      <SkeletonBlock className="mt-7 h-11 w-3/4" />
      <div className="mt-6 flex h-[660px] gap-2.5">
        <SkeletonBlock className="h-full flex-1" />
        {[1, 2, 3, 4, 5].map((n) => (
          <SkeletonBlock key={n} className="h-full w-16 xl:w-[84px]" />
        ))}
      </div>
    </div>
  );
}
