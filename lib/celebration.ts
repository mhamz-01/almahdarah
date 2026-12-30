/**
 * The week the portal celebrates finishing ʿUmdat al-Ahkam: its own colours, a banner on the home
 * page and a message after signing in. It starts and ends by itself; to move it, change `start`.
 */
export const UMDAH_WEEK = { start: "2026-12-30T00:00:00+05:00", days: 7 };

export function isUmdahWeek(now: Date): boolean {
  const start = Date.parse(UMDAH_WEEK.start);
  return now.getTime() >= start && now.getTime() < start + UMDAH_WEEK.days * 86_400_000;
}
