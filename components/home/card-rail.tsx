"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ComponentType, type PointerEvent, type ReactNode } from "react";
import { CourseStep } from "./course-step";
import styles from "./card-rail.module.css";

export { styles as railStyles };

const useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;
const DRAG = 6; // px before a press counts as a drag rather than a click

interface CardRailProps<T> {
  items: T[];
  keyOf: (item: T) => string;
  look: "gallery" | "deck";
  label: string;
  /** the contents of one card; `active` is the card in the middle */
  card: (item: T, active: boolean, index: number) => ReactNode;
  /** something to show above the row that can also move it */
  above?: ComponentType<{ items: T[]; current: number; go: (i: number) => void }>;
}

/**
 * Cards moved left and right by swipe, trackpad, mouse drag, arrow keys or the buttons. It is a real
 * scroller, so touch feels native; the depth of each card just follows how far it is from the middle.
 */
export function CardRail<T>({ items, keyOf, look, label, card, above: Above }: CardRailProps<T>) {
  const rail = useRef<HTMLUListElement>(null);
  const drag = useRef<{ x: number; left: number; from: number; moved: boolean } | null>(null);
  const settle = useRef<number | undefined>(undefined);
  // open on the second card, so there is visibly something on both sides
  const [current, setCurrent] = useState(Math.min(1, items.length - 1));
  const first = useRef(current);

  const leftOf = (el: HTMLElement, i: number) => {
    const li = el.children[i] as HTMLElement;
    return li.offsetLeft + li.offsetWidth / 2 - el.clientWidth / 2;
  };

  const go = (i: number) => {
    const el = rail.current;
    if (!el) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: leftOf(el, Math.max(0, Math.min(items.length - 1, i))), behavior: still ? "instant" : "smooth" });
  };

  useBrowserLayoutEffect(() => {
    const el = rail.current;
    if (!el) return;
    let frame = 0;
    let middle = first.current;

    const paint = () => {
      frame = 0;
      const cards = Array.from(el.children) as HTMLElement[];
      const step = cards.length > 1 ? cards[1].offsetLeft - cards[0].offsetLeft : 1;
      const at = (el.scrollLeft - leftOf(el, 0)) / step;
      cards.forEach((li, i) => {
        const p = Math.max(-2, Math.min(2, i - at));
        li.style.setProperty("--p", p.toFixed(3));
        li.style.zIndex = String(10 - Math.round(Math.abs(i - at)));
      });
      middle = Math.max(0, Math.min(cards.length - 1, Math.round(at)));
      setCurrent(middle);
    };
    const queue = () => {
      frame ||= requestAnimationFrame(paint);
    };
    const resize = () => {
      el.scrollTo({ left: leftOf(el, middle), behavior: "instant" });
      paint();
    };

    resize();
    el.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(settle.current);
      el.removeEventListener("scroll", queue);
      window.removeEventListener("resize", resize);
    };
  }, []);

  // touch scrolls by itself; this is for the mouse
  const onPointerDown = (e: PointerEvent<HTMLUListElement>) => {
    const el = e.currentTarget;
    // popups opened from a card bubble through React, but are not inside the row
    if (e.pointerType !== "mouse" || e.button !== 0 || !el.contains(e.target as Node)) return;
    window.clearTimeout(settle.current);
    drag.current = { x: e.clientX, left: el.scrollLeft, from: current, moved: false };

    const move = (ev: globalThis.PointerEvent) => {
      const d = drag.current;
      if (!d) return;
      if (!d.moved && Math.abs(ev.clientX - d.x) < DRAG) return;
      d.moved = true;
      el.dataset.dragging = "true";
      el.scrollLeft = d.left - (ev.clientX - d.x);
    };
    const up = (ev: globalThis.PointerEvent) => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      const d = drag.current;
      if (!d?.moved) {
        drag.current = null;
        return;
      }
      const li = el.children[0] as HTMLElement;
      const by = (d.x - ev.clientX) / li.offsetWidth;
      // a short flick still turns one card
      go(d.from + (Math.abs(by) < 0.5 && Math.abs(by) > 0.08 ? Math.sign(by) : Math.round(by)));
      // the click that ends a drag arrives after this, so forget the drag a moment later
      window.setTimeout(() => (drag.current = null), 0);
      settle.current = window.setTimeout(() => delete el.dataset.dragging, 600);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  };

  return (
    <div>
      {Above && <Above items={items} current={current} go={go} />}
      <ul
        ref={rail}
        aria-label={label}
        className={`${styles.rail} ${styles[look]}`}
        onPointerDown={onPointerDown}
        onDragStart={(e) => e.preventDefault()}
        onKeyDown={(e) => {
          const by = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
          if (!by || !e.currentTarget.contains(e.target as Node)) return;
          e.preventDefault();
          go(current + by);
        }}
      >
        {items.map((item, i) => (
          <li
            key={keyOf(item)}
            onFocus={(e) => {
              if (i !== current && (e.target as HTMLElement).matches(":focus-visible")) go(i);
            }}
            onClickCapture={(e) => {
              const dragged = drag.current?.moved;
              // a card at the side comes forward first; keyboard clicks (detail 0) go straight through
              if (!dragged && (i === current || e.detail === 0)) return;
              e.preventDefault();
              e.stopPropagation();
              if (!dragged) go(i);
            }}
          >
            <div className={styles.face}>{card(item, i === current, i)}</div>
          </li>
        ))}
      </ul>
      <div className="flex justify-center">
        <CourseStep current={current} total={items.length} onGo={go} />
      </div>
    </div>
  );
}
