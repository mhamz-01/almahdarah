"use client";

import { useEffect, useState, type RefObject } from "react";

/** True once `targetRef` has scrolled out at the top of `scrollerRef`. Does no work while scrolling. */
export function useScrolledPast(targetRef: RefObject<HTMLElement | null>, scrollerRef: RefObject<HTMLElement | null>): boolean {
  const [past, setPast] = useState(false);

  useEffect(() => {
    const target = targetRef.current;
    if (!target) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const { isIntersecting, boundingClientRect, rootBounds } = entries[entries.length - 1];
        setPast(!isIntersecting && rootBounds !== null && rootBounds.height > 0 && boundingClientRect.bottom <= rootBounds.top);
      },
      { root: scrollerRef.current },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [targetRef, scrollerRef]);

  return past;
}
