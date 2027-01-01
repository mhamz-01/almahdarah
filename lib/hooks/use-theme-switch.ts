"use client";

import { useTheme } from "next-themes";
import { useHasMounted } from "@/lib/hooks/use-has-mounted";

export function useThemeSwitch() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useHasMounted();
  const isDark = mounted && resolvedTheme === "dark";
  return { isDark, mounted, toggle: () => setTheme(isDark ? "light" : "dark") };
}
