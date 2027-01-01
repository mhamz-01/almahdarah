// A class's Zoom link: only real Zoom addresses are ever saved or shown to students.

const ZOOM_HOSTS = ["zoom.us", "zoom.com"];
const MAX_LENGTH = 500;

export type ZoomLinkResult = { ok: true; value: string | null } | { ok: false; error: string };

/** An empty value means "no link". */
export function parseZoomLink(input: unknown): ZoomLinkResult {
  if (input === null || input === undefined) return { ok: true, value: null };
  if (typeof input !== "string") return { ok: false, error: "Invalid Zoom link" };
  const text = input.trim();
  if (!text) return { ok: true, value: null };

  const error = "Paste the full Zoom link. It starts with https:// and contains zoom.us";
  if (text.length > MAX_LENGTH || !URL.canParse(text)) return { ok: false, error };
  const url = new URL(text);
  const host = url.hostname.toLowerCase();
  const isZoom = ZOOM_HOSTS.some((h) => host === h || host.endsWith(`.${h}`));
  if (url.protocol !== "https:" || !isZoom || url.username || url.password || url.port || url.pathname === "/") return { ok: false, error };
  return { ok: true, value: url.toString() };
}
