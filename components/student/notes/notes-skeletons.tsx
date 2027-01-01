// Placeholders shown while each part of the notes module loads.

import { SkeletonBlock, SkeletonLine } from "@/components/ui/skeleton";

export function NoteWorkspaceSkeleton() {
  return (
    <div role="status" className="flex h-full min-h-[320px] flex-col bg-surface px-4 py-2.5">
      <span className="sr-only">Opening your notes…</span>
      <div className="flex items-center gap-2.5">
        <SkeletonLine className="h-9 w-9 rounded-[10px]" />
        <SkeletonLine className="w-24" />
      </div>
      <SkeletonLine className="mt-16 h-6 w-3/5" />
      <SkeletonLine className="mt-7 w-full" />
      <SkeletonLine className="mt-3.5 w-11/12" />
      <SkeletonLine className="mt-3.5 w-4/6" />
    </div>
  );
}

export function TodayClassSkeleton() {
  return <SkeletonBlock className="h-[132px] rounded-[18px]" />;
}

export function NotesTableSkeleton() {
  return (
    <div role="status">
      <span className="sr-only">Loading your notes…</span>
      <SkeletonLine className="h-9 w-full max-w-[420px] rounded-lg" />
      <div className="mt-4 border-t border-border">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="flex h-[45px] items-center gap-6 border-b border-border px-2.5">
            <SkeletonLine className="w-2/5" />
            <SkeletonLine className="ml-auto w-20" />
          </div>
        ))}
      </div>
    </div>
  );
}
