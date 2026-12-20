"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { JoinCommunityDialog } from "@/components/community/join-community-dialog";
import { CourseArt } from "./course-art";
import { scenes } from "./course-scenes";
import { CourseStep } from "./course-step";
import type { FreeItem } from "./free-library";

/**
 * Wide screens: the six scenes stand side by side. The one that sounds like the visitor opens out,
 * turns from night to light and offers the way in; the others wait as slim windows.
 */
export function CourseStage({ items }: { items: FreeItem[] }) {
  const courses = items.filter((it) => scenes[it.slug]);
  const [current, setCurrent] = useState(0);
  const panels = useRef<HTMLUListElement>(null);
  const intent = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(intent.current), []);

  const go = (i: number) => {
    window.clearTimeout(intent.current);
    setCurrent(Math.max(0, Math.min(courses.length - 1, i)));
  };

  // left and right arrows walk the row; focus follows, so keyboard users never lose their place
  const onKeyDown = (e: KeyboardEvent<HTMLUListElement>) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    const next = current + step;
    if (!step || next < 0 || next >= courses.length) return;
    e.preventDefault();
    go(next);
    (panels.current?.children[next] as HTMLElement | undefined)?.focus({ preventScroll: true });
  };

  return (
    <div className="mt-12 hidden lg:block">
      <div className="flex items-center justify-between gap-6">
        <p className="text-[16px] font-semibold text-ink">Which one sounds like you?</p>
        <CourseStep current={current} total={courses.length} onGo={go} />
      </div>
      <div className="mt-3.5 flex flex-wrap gap-2.5">
        {courses.map((it, i) => (
          <button
            key={it.slug}
            type="button"
            aria-pressed={i === current}
            onClick={() => go(i)}
            className={`h-11 cursor-pointer rounded-full border px-[18px] text-[14.5px] font-medium transition-colors ${
              i === current ? "border-primary bg-primary text-primary-ink" : "border-border-strong text-ink hover:border-primary"
            }`}
          >
            {scenes[it.slug].ask}
          </button>
        ))}
      </div>

      <ul ref={panels} onKeyDown={onKeyDown} className="mt-6 flex h-[660px] gap-2.5">
        {courses.map((it, i) => {
          const s = scenes[it.slug];
          const open = i === current;
          return (
            <li
              key={it.slug}
              tabIndex={-1}
              // a short pause, so sweeping the mouse across the row doesn't flip every card
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse") intent.current = window.setTimeout(() => setCurrent(i), 160);
              }}
              onPointerLeave={() => window.clearTimeout(intent.current)}
              style={{ background: s.bg, flexGrow: open ? 1 : 0 }}
              className="group relative min-w-0 basis-[64px] overflow-hidden rounded-[24px] text-white outline-primary transition-[flex-grow] focus-visible:outline-2 focus-visible:outline-offset-2 duration-700 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none xl:basis-[84px]"
            >
              <div aria-hidden className={`absolute inset-x-0 top-0 ${open ? "bottom-[132px]" : "bottom-0"}`}>
                <CourseArt scene={s} active={open} sizes="(min-width:1200px) 760px, 60vw" />
                <div
                  className="absolute inset-0"
                  style={{
                    background: open
                      ? `linear-gradient(180deg, ${s.bg}eb 0%, ${s.bg}8c 28%, transparent 50%, transparent 78%, ${s.bg} 100%)`
                      : `linear-gradient(180deg, ${s.bg}80 0%, transparent 30%, transparent 55%, ${s.bg}e6 100%)`,
                  }}
                />
              </div>

              {/* closed: the whole window is the button, numbered and named, with its course colour at the foot */}
              <button
                type="button"
                onClick={(e) => {
                  go(i);
                  // opened from the keyboard: the button is about to hide, so hand focus to its panel
                  if (e.detail === 0) (e.currentTarget.parentElement as HTMLElement).focus({ preventScroll: true });
                }}
                aria-label={`Show ${it.title}`}
                className={`absolute inset-0 flex cursor-pointer flex-col items-center justify-between rounded-[24px] py-5 transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white ${
                  open ? "invisible" : ""
                }`}
              >
                <span className="font-mono text-[12px] tracking-[0.08em] [text-shadow:0_1px_8px_rgba(0,0,0,.9)]">0{i + 1}</span>
                <span className="flex flex-col items-center gap-4">
                  <span className="rotate-180 text-[15px] font-semibold tracking-[0.02em] whitespace-nowrap [writing-mode:vertical-rl] [text-shadow:0_1px_10px_rgba(0,0,0,.9)]">
                    {it.title}
                  </span>
                  <span
                    aria-hidden
                    style={{ background: s.accent }}
                    className="h-[3px] w-5 rounded-full transition-[width] duration-300 group-hover:w-9"
                  />
                </span>
              </button>

              {/* open: the problem over the scene, the course beneath it */}
              <div
                className={`absolute inset-0 flex flex-col transition-opacity duration-500 ${
                  open ? "opacity-100 delay-300" : "invisible opacity-0"
                }`}
              >
                <div className="flex-1 px-8 pt-9 text-center">
                  <span className="font-mono text-[11px] tracking-[0.2em] uppercase opacity-80">
                    {it.live ? "Live every week" : "Recorded series"}
                  </span>
                  <p className="mx-auto mt-4 max-w-[20ch] text-[clamp(28px,3vw,42px)] leading-[1.18] font-light tracking-[-0.025em] text-balance text-white [text-shadow:0_2px_16px_rgba(0,0,0,.65)]">
                    &ldquo;{s.line}{" "}
                    <span className="font-medium" style={{ color: s.accent }}>
                      {s.turn}
                    </span>
                    &rdquo;
                  </p>
                </div>

                <div className="flex h-[150px] items-end justify-between gap-6 px-7 pb-7">
                  <div className="min-w-0">
                    <h3 className="text-[23px] leading-[1.2] font-semibold text-white">{it.title}</h3>
                    <p className="mt-1.5 line-clamp-2 max-w-[46ch] text-[13.5px] leading-[1.5] text-white/80">{it.desc}</p>
                    <p className="mt-1.5 text-[12.5px] text-white/60">{it.schedule}</p>
                  </div>
                  <div className="flex flex-none flex-col items-center gap-1">
                    <JoinCommunityDialog courseTitle={it.title}>
                      <button
                        type="button"
                        style={{ background: s.accent, color: s.bg }}
                        className="flex h-[52px] cursor-pointer items-center gap-2.5 rounded-full px-7 text-[15.5px] font-semibold transition-transform hover:-translate-y-0.5"
                      >
                        Enroll now <span aria-hidden>→</span>
                      </button>
                    </JoinCommunityDialog>
                    <Link href={`/courses/${it.slug}`} className="flex h-10 items-center text-[14px] font-medium text-white/90 hover:underline">
                      Read the full story
                    </Link>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
