"use client";

import { useEffect } from "react";

const clamp = (v: number) => Math.min(1, Math.max(0, v));

/** Ties every `[data-rise]` element to the scroll: it lifts in from below and fades out at the top. */
export function ScrollRise() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const items = Array.from(document.querySelectorAll<HTMLElement>("[data-rise]"));
    let frame = 0;

    const paint = () => {
      frame = 0;
      const vh = window.innerHeight;
      for (const el of items) {
        const { top, bottom } = el.getBoundingClientRect();
        const enter = clamp((vh * 0.96 - top) / (vh * 0.2));
        const leave = clamp((bottom - 40) / (vh * 0.16));
        el.style.opacity = String(enter * leave);
        el.style.transform = `translate3d(0, ${(1 - enter) * 48}px, 0) scale(${0.96 + enter * 0.04})`;
      }
    };
    const queue = () => {
      frame ||= requestAnimationFrame(paint);
    };

    paint();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, []);

  return null;
}
