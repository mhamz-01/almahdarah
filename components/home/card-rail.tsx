"use client";

import { memo, useEffect, useLayoutEffect, useRef, useState, type ComponentType, type PointerEvent, type ReactNode } from "react";
import { CourseStep } from "./course-step";
import styles from "./card-rail.module.css";

const useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;
const DRAG = 6; // px before a press counts as a drag rather than a click
const REST = 140; // ms without a scroll event before the row counts as still

interface FaceProps<T> {
  item: T;
  active: boolean;
  index: number;
  card: (item: T, active: boolean, index: number) => ReactNode;
}

// memoised, so moving the row re-renders only the card that arrives and the one that leaves
const Face = memo(function Face<T>({ item, active, index, card }: FaceProps<T>) {
  return <div className={styles.face}>{card(item, active, index)}</div>;
}) as <T>(props: FaceProps<T>) => ReactNode;

interface CardRailProps<T> {
  items: T[];
  keyOf: (item: T) => string;
  look: "gallery" | "deck";
  label: string;
  /** carry on from the last card to the first, and back; for rows of several screens or more */
  loop?: boolean;
  /** the contents of one card; `active` is the card the row has come to rest on */
  card: (item: T, active: boolean, index: number) => ReactNode;
  /** something to show above the row that can also move it */
  above?: ComponentType<{ items: T[]; current: number; settled: number; go: (i: number) => void }>;
}

/**
 * Cards moved left and right by swipe, trackpad, mouse drag, arrow keys or the buttons. It is a real
 * scroller, so touch feels native. The depth of each card is a CSS scroll-driven animation, so nothing
 * here runs per frame except working out which card is in the middle.
 */
export function CardRail<T>({ items, keyOf, look, label, loop = false, card, above: Above }: CardRailProps<T>) {
  const rail = useRef<HTMLUListElement>(null);
  const drag = useRef<{ x: number; left: number; from: number; moved: boolean } | null>(null);
  const goal = useRef<number | null>(null); // where a button is taking us, so quick presses add up
  const rest = useRef<() => void>(() => {});
  // A looping row holds three copies and always comes to rest in the middle one. Positions below count
  // through all the copies; `% n` gives the course.
  const n = items.length;
  const total = loop ? n * 3 : n;
  const home = loop ? n : 0;
  const touching = useRef(false);
  // open on the second card, so there is visibly something on both sides
  const [current, setCurrent] = useState(home + Math.min(1, n - 1));
  // follows `current` once the row is still: images and other heavy work wait for this
  const [settled, setSettled] = useState(current);
  const first = useRef(current);
  const spot = useRef(current); // `current`, without waiting for a render

  const leftOf = (el: HTMLElement, i: number) => {
    const li = el.children[i] as HTMLElement;
    return li.offsetLeft + li.offsetWidth / 2 - el.clientWidth / 2;
  };

  const go = (i: number) => {
    const el = rail.current;
    if (!el) return;
    let to = i;
    if (loop && (i < 1 || i > total - 2)) {
      // about to run out of copies: step back one whole set, which looks the same, and carry on
      const by = i < 1 ? n : -n;
      el.dataset.dragging = "true"; // no snapping until the row is still
      el.scrollTo({ left: el.scrollLeft + by * (leftOf(el, 1) - leftOf(el, 0)), behavior: "instant" });
      to += by;
    }
    to = Math.max(0, Math.min(total - 1, to));
    goal.current = to;
    rest.current(); // a wait left over from the last move must not cut this one short
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: leftOf(el, to), behavior: still ? "instant" : "smooth" });
  };

  useBrowserLayoutEffect(() => {
    const el = rail.current;
    if (!el) return;
    let frame = 0;
    let timer = 0;
    let middle = first.current;
    let width = 0;
    let start = 0;
    let step = 1;

    const track = () => {
      frame = 0;
      middle = Math.max(0, Math.min(el.children.length - 1, Math.round((el.scrollLeft - start) / step)));
      spot.current = middle;
      setCurrent(middle);
    };
    const wait = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (drag.current || touching.current) return; // held still; letting go starts the wait again
        // a busy browser can pause a glide for longer than the wait: finish the trip, don't drop it
        if (goal.current !== null && Math.abs(el.scrollLeft - start - goal.current * step) > 2) {
          el.scrollTo({ left: start + goal.current * step, behavior: "smooth" });
          wait();
          return;
        }
        track();
        goal.current = null;
        delete el.dataset.dragging;
        const inHome = home + (middle % n);
        if (inHome !== middle) {
          middle = inHome;
          el.scrollTo({ left: start + middle * step, behavior: "instant" });
          spot.current = middle;
          setCurrent(middle);
        }
        setSettled(middle);
      }, REST);
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(track);
      wait();
    };
    const resize = () => {
      // a phone's address bar sliding away also fires resize; only a new width moves the cards
      if (el.clientWidth === width) return;
      width = el.clientWidth;
      start = leftOf(el, 0);
      step = el.children.length > 1 ? leftOf(el, 1) - start : 1;
      el.scrollTo({ left: start + middle * step, behavior: "instant" });
    };

    const touch = (e: TouchEvent) => {
      touching.current = e.touches.length > 0;
      if (!touching.current) wait();
    };

    // the visitor has taken over, so forget where a button was heading
    const takeOver = () => {
      goal.current = null;
    };

    rest.current = wait;
    resize();
    el.addEventListener("scroll", onScroll, { passive: true });
    el.addEventListener("wheel", takeOver, { passive: true });
    el.addEventListener("touchstart", touch, { passive: true });
    el.addEventListener("touchend", touch);
    el.addEventListener("touchcancel", touch);
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      el.removeEventListener("scroll", onScroll);
      el.removeEventListener("wheel", takeOver);
      el.removeEventListener("touchstart", touch);
      el.removeEventListener("touchend", touch);
      el.removeEventListener("touchcancel", touch);
      window.removeEventListener("resize", resize);
    };
  }, [home, n]);

  // touch scrolls by itself; this is for the mouse
  const onPointerDown = (e: PointerEvent<HTMLUListElement>) => {
    const el = e.currentTarget;
    goal.current = null;
    // popups opened from a card bubble through React, but are not inside the row
    if (e.pointerType !== "mouse" || e.button !== 0 || !el.contains(e.target as Node)) return;
    drag.current = { x: e.clientX, left: el.scrollLeft, from: current, moved: false };

    const move = (ev: globalThis.PointerEvent) => {
      const d = drag.current;
      if (!d) return;
      if (!d.moved) {
        if (Math.abs(ev.clientX - d.x) < DRAG) return;
        // start from here, not from the press: the row may still have been gliding
        d.moved = true;
        d.x = ev.clientX;
        d.left = el.scrollLeft;
        el.dataset.dragging = "true";
      }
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
      const step = n > 1 ? leftOf(el, 1) - leftOf(el, 0) : 1;
      const nearest = Math.round((el.scrollLeft - leftOf(el, 0)) / step);
      const by = (d.x - ev.clientX) / step;
      // a short flick still turns one card
      go(nearest === d.from && Math.abs(by) > 0.08 ? d.from + Math.sign(by) : nearest);
      // the click that ends a drag arrives after this, so forget the drag a moment later
      window.setTimeout(() => (drag.current = null), 0);
      rest.current();
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  };

  const turn = (by: number) => go((goal.current ?? spot.current) + by);

  return (
    <div>
      {Above && <Above items={items} current={current % n} settled={settled % n} go={(i) => go(home + i)} />}
      <ul
        ref={rail}
        aria-label={label}
        className={`${styles.rail} ${styles[look]}`}
        onPointerDown={onPointerDown}
        onClick={(e) => {
          // the copies are inert, so a click on one lands here: bring that card forward
          if (!loop || e.target !== e.currentTarget || drag.current?.moved) return;
          const el = e.currentTarget;
          const x = e.clientX - el.getBoundingClientRect().left - el.clientWidth / 2;
          go(Math.round((el.scrollLeft + x - leftOf(el, 0)) / (leftOf(el, 1) - leftOf(el, 0))));
        }}
        onDragStart={(e) => e.preventDefault()}
        onKeyDown={(e) => {
          const by = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
          if (!by || !e.currentTarget.contains(e.target as Node)) return;
          e.preventDefault();
          turn(by);
        }}
      >
        {Array.from({ length: total }, (_, i) => (
          <li
            key={`${Math.floor(i / n)}-${keyOf(items[i % n])}`}
            data-current={i % n === current % n || undefined}
            inert={loop && Math.floor(i / n) !== 1}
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
            <Face item={items[i % n]} active={i % n === settled % n} index={i % n} card={card} />
          </li>
        ))}
      </ul>
      <div className="flex justify-center">
        <CourseStep current={current % n} total={n} loop={loop} onGo={(i) => turn(i - (current % n))} />
      </div>
    </div>
  );
}
