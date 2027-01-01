import type { ComponentProps } from "react";
import { LessonList } from "@/components/student/lecture/lesson-list";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";

/** The lesson list, sliding in from the side. */
export function LessonDrawer({ onClose, ...list }: ComponentProps<typeof LessonList> & { onClose: () => void }) {
  return (
    <Sheet open onOpenChange={(open) => !open && onClose()}>
      <SheetContent side="left" aria-describedby={undefined}>
        <SheetTitle className="sr-only">Lessons</SheetTitle>
        <div className="soft-scroll min-h-0 flex-1 overflow-y-auto">
          <LessonList {...list} />
        </div>
      </SheetContent>
    </Sheet>
  );
}
