// How a shortcut such as "Mod-Alt-1" is written for the student's computer.

const MAC: Record<string, string> = { Mod: "⌘", Alt: "⌥", Shift: "⇧" };
const OTHER: Record<string, string> = { Mod: "Ctrl" };

export function formatShortcut(keys: string, mac: boolean): string {
  const names = mac ? MAC : OTHER;
  return keys
    .split("-")
    .map((k) => names[k] ?? k)
    .join(mac ? "" : "+");
}
