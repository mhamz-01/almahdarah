import { ClassActions } from "@/components/student/notes/class-actions";
import { loadTodayClass } from "@/lib/student-notes/today-class";

export async function TodayClassCard() {
  const today = await loadTodayClass();
  if (!today) return null;
  return (
    <section aria-label="Today's class" className="flex flex-wrap items-center justify-between gap-5 rounded-[18px] bg-navy px-5 py-6 text-white sm:px-7">
      <div className="min-w-0">
        <p className="text-[13.5px] text-white/80">
          Today’s class, {today.startTime} · {today.teacher}
        </p>
        <h2 className="mt-1 text-[24px] leading-tight font-semibold tracking-[-0.02em]">{today.subject}</h2>
        <p className="mt-1.5 text-[14px] text-white/80">
          {today.join ? `Join on Zoom, then keep your notes open beside it.${today.window ? " Joining before class ends marks you present." : ""}` : "Keep your notes open beside the class."}
        </p>
      </div>
      <ClassActions onDark />
    </section>
  );
}
