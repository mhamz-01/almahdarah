import { OPENS_EARLY_MINUTES, parseClock } from "@/lib/class-time";

interface ZoomLinkFieldProps {
  value: string;
  /** The class's start time as typed, which decides when the button opens. */
  startTime: string;
  onChange: (url: string) => void;
  inputClassName: string;
}

export function ZoomLinkField({ value, startTime, onChange, inputClassName }: ZoomLinkFieldProps) {
  const readable = parseClock(startTime) !== null;
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-[12px] font-bold text-ink">Zoom link</span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        type="url"
        inputMode="url"
        placeholder="https://zoom.us/j/…"
        className={inputClassName}
      />
      <span className={`text-[11.5px] leading-[1.45] ${readable ? "text-muted" : "font-semibold text-gold-ink"}`}>
        {readable
          ? `Used every week. “Join Zoom” opens ${OPENS_EARLY_MINUTES} minutes before ${startTime.trim()}, Pakistan time. Joining before the class ends marks the student present.`
          : "Write the start time like 8:30 PM (Pakistan time). Otherwise “Join Zoom” stays open all day and doesn’t mark attendance."}
      </span>
    </label>
  );
}
