import { NotesTableSkeleton, TodayClassSkeleton } from "@/components/student/notes/notes-skeletons";
import { SkeletonLine } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="flex max-w-[1100px] flex-col gap-7">
      <SkeletonLine className="h-10 w-40" />
      <TodayClassSkeleton />
      <NotesTableSkeleton />
    </div>
  );
}
