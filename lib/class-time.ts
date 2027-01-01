// When a class can be joined. The timetable holds times as the admin typed them
// ("8:30 PM", "60 min"); they are Pakistan time, which has no daylight saving.

const PAKISTAN_OFFSET_MS = 5 * 3_600_000;
const MINUTE = 60_000;
const DEFAULT_MINUTES = 60;
/** Students can join a little before the class starts. */
export const OPENS_EARLY_MINUTES = 10;
/** Classes run over, and connections drop: joining stays possible a little longer. */
const STAY_OPEN_MINUTES = 30;

/** Times in milliseconds since 1970. */
export interface ClassWindow {
  opensAt: number;
  /** Joining from opensAt until now counts as attending. */
  endsAt: number;
  closesAt: number;
}

export type JoinPhase = "early" | "open" | "over";

/** Minutes after midnight, or null when it isn't clearly a clock time ("After Isha", or "8:30" without AM or PM). */
export function parseClock(text: string): number | null {
  const m = /^(\d{1,2})(?:[:.](\d{2}))?\s*([ap])?\.?(?:m\.?)?(?:\s*\(?(?:pkt|pakistan time)\)?)?$/i.exec(text.trim());
  if (!m) return null;
  const hour = Number(m[1]);
  const minute = Number(m[2] ?? 0);
  if (minute > 59) return null;
  const half = m[3]?.toLowerCase();
  if (half) return hour >= 1 && hour <= 12 ? ((hour % 12) + (half === "p" ? 12 : 0)) * 60 + minute : null;
  return m[2] !== undefined && hour >= 12 && hour <= 23 ? hour * 60 + minute : null;
}

/** "60 min", "1 hour", "1.5 hours", "1h 30m", "90". */
export function parseDuration(text: string): number {
  const t = text.trim().toLowerCase();
  const hours = Number(/(\d+(?:\.\d+)?)\s*h/.exec(t)?.[1] ?? 0);
  const minutes = Number(/(\d+)\s*m/.exec(t)?.[1] ?? (/^\d+$/.test(t) ? t : 0));
  const total = Math.round(hours * 60 + minutes);
  return total > 0 && total <= 12 * 60 ? total : DEFAULT_MINUTES;
}

/** Null when the start time can't be read: the class can then be joined all day. */
export function classWindow(date: string, startTime: string, duration: string): ClassWindow | null {
  const start = parseClock(startTime);
  if (start === null) return null;
  const startsAt = Date.parse(`${date}T00:00:00Z`) - PAKISTAN_OFFSET_MS + start * MINUTE;
  const endsAt = startsAt + parseDuration(duration) * MINUTE;
  return { opensAt: startsAt - OPENS_EARLY_MINUTES * MINUTE, endsAt, closesAt: endsAt + STAY_OPEN_MINUTES * MINUTE };
}

export function joinPhase(window: ClassWindow | null, now: number): JoinPhase {
  if (!window) return "open";
  if (now < window.opensAt) return "early";
  return now < window.closesAt ? "open" : "over";
}

/** Whether joining now counts as attending. Never when the class time isn't known. */
export const countsAsPresent = (window: ClassWindow | null, now: number): boolean =>
  window !== null && now >= window.opensAt && now < window.endsAt;
