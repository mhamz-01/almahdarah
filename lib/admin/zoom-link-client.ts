import { readApiJson } from "@/lib/read-api-json";

/** Saves a class's Zoom link (empty removes it) and returns it as stored. */
export async function saveZoomLink(scheduleId: number, url: string): Promise<string> {
  const res = await fetch(`/api/admin/schedule/${scheduleId}/zoom-link`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url }),
  });
  const json = await readApiJson<{ ok: boolean; url?: string | null; error?: string }>(res);
  if (!json.ok) throw new Error(json.error ?? "Couldn't save the Zoom link");
  return json.url ?? "";
}
