"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { JoinCommunityDialog } from "@/components/community/join-community-dialog";
import { Tilt } from "./tilt";

export interface FreeItem {
  slug: string;
  title: string;
  subject: string;
  ar: string;
  by: string;
  desc: string;
  schedule: string;
  duration: string;
  live: boolean;
  image: string | null;
}

const pad = (n: number) => String(n).padStart(2, "0");

/** Phones and tablets: one card per course, swiped sideways, with everything needed to enroll on it. */
function CourseSwiper({ items }: { items: FreeItem[] }) {
  const [current, setCurrent] = useState(0);
  const track = useRef<HTMLUListElement>(null);
  const n = items.length;

  const onScroll = () => {
    const el = track.current;
    if (!el) return;
    const middle = el.scrollLeft + el.clientWidth / 2;
    const gaps = Array.from(el.children, (c) => {
      const card = c as HTMLElement;
      return Math.abs(card.offsetLeft + card.offsetWidth / 2 - middle);
    });
    setCurrent(gaps.indexOf(Math.min(...gaps)));
  };

  const show = (i: number) =>
    track.current?.children[i]?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "center",
    });

  return (
    <div className="mt-10 lg:hidden">
      <ul
        ref={track}
        onScroll={onScroll}
        className="relative -mx-7 flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-7 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {items.map((it) => (
          <li
            key={it.slug}
            className="flex w-[86%] flex-none snap-center flex-col overflow-hidden rounded-[20px] border border-border bg-surface shadow-[var(--shadow-md)] sm:w-[360px]"
          >
            <Link
              href={`/courses/${it.slug}`}
              aria-label={it.title}
              className="relative block aspect-video bg-navy"
            >
              {it.image ? (
                <Image
                  src={it.image}
                  alt=""
                  fill
                  sizes="(min-width:640px) 360px, 86vw"
                  className="object-cover"
                />
              ) : (
                <span
                  dir="rtl"
                  className="absolute inset-0 flex items-center justify-center px-5 text-center font-kufi text-[34px] leading-[1.25] text-accent"
                >
                  {it.ar}
                </span>
              )}
              <span className="absolute top-3 left-3 rounded-full bg-[rgba(8,20,34,.65)] px-2.5 py-1 font-mono text-[10px] tracking-[0.1em] text-white backdrop-blur-sm">
                {it.live ? "LIVE · WEEKLY" : "RECORDED SERIES"}
              </span>
            </Link>

            <div className="flex flex-1 flex-col p-[18px]">
              <span className="font-mono text-[11px] tracking-[0.1em] text-primary">
                {it.subject}
              </span>
              <h3 className="mt-2 text-[21px] leading-[1.15] font-semibold tracking-[-0.025em] text-ink">
                {it.title}
              </h3>
              {it.by && (
                <p className="mt-1.5 text-[13.5px] text-muted">{it.by}</p>
              )}
              <p className="mt-3 line-clamp-3 text-[14.5px] leading-[1.55] text-text">
                {it.desc}
              </p>

              <div className="mt-auto pt-4">
                <p className="border-t border-border pt-3 text-[13px] leading-[1.5] text-muted">
                  <b className="font-semibold text-ink">{it.duration}</b>
                  <br />
                  {it.schedule}
                </p>
                <JoinCommunityDialog courseTitle={it.title}>
                  <button
                    type="button"
                    className="mt-4 flex h-[50px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-full bg-primary text-[15px] font-semibold text-primary-ink active:brightness-95"
                  >
                    Enroll now <span aria-hidden>→</span>
                  </button>
                </JoinCommunityDialog>
                <Link
                  href={`/courses/${it.slug}`}
                  className="mt-1 flex h-11 items-center justify-center text-[14px] font-medium text-ink active:text-primary"
                >
                  See what&apos;s inside
                </Link>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-3 flex items-center justify-between gap-4">
        <div className="flex items-center">
          {items.map((it, i) => (
            <button
              key={it.slug}
              type="button"
              onClick={() => show(i)}
              aria-label={`Show ${it.title}`}
              aria-current={i === current}
              className="flex h-8 items-center px-[3px]"
            >
              <span
                className={`block h-1.5 rounded-full transition-all duration-300 ${i === current ? "w-6 bg-primary" : "w-1.5 bg-border-strong"}`}
              />
            </button>
          ))}
        </div>
        <span className="font-mono text-xs text-muted">
          {pad(current + 1)} / {pad(n)}
        </span>
      </div>
    </div>
  );
}

/** Auto-advancing showcase of the free courses (7s per slide, pauses on hover). */
export function FreeLibrary({ items }: { items: FreeItem[] }) {
  const [idx, setIdx] = useState(0);
  const [cycle, setCycle] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = items.length;
  const active = items[idx];

  const go = (i: number) => {
    setIdx(i);
    setCycle((c) => c + 1);
  };

  return (
    <>
      <CourseSwiper items={items} />
      <div
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        className="mt-14 hidden grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] items-center gap-[clamp(28px,4vw,56px)] lg:grid"
      >
        <div>
          <Tilt className="relative aspect-video overflow-hidden rounded-[18px] bg-navy shadow-[0_40px_80px_-40px_rgba(14,42,71,.55),0_0_0_1px_var(--border)] will-change-transform">
            <Link
              href={`/courses/${active.slug}`}
              aria-label={active.title}
              className="absolute inset-0 z-10"
            />
            {items.map((it, i) => (
              <div
                key={it.slug}
                className="absolute inset-0 transition-[opacity,transform] duration-[900ms,8000ms] ease-[ease,linear]"
                style={{
                  opacity: i === idx ? 1 : 0,
                  transform: i === idx ? "scale(1.08)" : "scale(1)",
                }}
              >
                {it.image ? (
                  <Image
                    src={it.image}
                    alt=""
                    fill
                    sizes="(min-width:1024px) 700px, 100vw"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-navy">
                    <div
                      className="ds-lattice absolute inset-0 opacity-60"
                      aria-hidden
                    />
                    <span
                      dir="rtl"
                      className="relative px-8 text-center font-kufi text-[clamp(36px,6vw,76px)] leading-[1.2] text-accent"
                    >
                      {it.ar}
                    </span>
                  </div>
                )}
              </div>
            ))}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[rgba(8,20,34,.8)] from-0% via-[rgba(8,20,34,.25)] via-[26%] to-transparent to-[46%]" />
            <span className="absolute top-4 left-4 rounded-full bg-[rgba(8,20,34,.55)] px-3 py-1.5 font-mono text-[11px] tracking-[0.1em] text-white backdrop-blur-sm">
              {active.live ? "LIVE · WEEKLY" : "RECORDED SERIES"}
            </span>
            <div className="pointer-events-none absolute right-5 bottom-[18px] left-5 flex items-center justify-between gap-4">
              <span className="flex min-w-0 items-center gap-3.5 text-white">
                <span className="relative flex h-[52px] w-[52px] flex-none items-center justify-center">
                  <span className="absolute inset-0 animate-[ds-ring_2s_ease-out_infinite] rounded-full bg-white/55" />
                  <span className="relative flex h-[52px] w-[52px] items-center justify-center rounded-full bg-white pl-[3px] text-[15px] text-[#0E2A47]">
                    ▶
                  </span>
                </span>
                <span className="flex min-w-0 flex-col leading-[1.3]">
                  <span className="text-[15px] font-semibold">
                    {active.live ? "Join the class" : "Start watching"}
                  </span>
                  <span className="truncate text-[12.5px] opacity-80">
                    {active.title}
                  </span>
                </span>
              </span>
            </div>
          </Tilt>

          <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-6">
            {items.map((it, i) => {
              const on = i === idx;
              return (
                <button
                  key={it.slug}
                  type="button"
                  onClick={() => go(i)}
                  aria-label={it.title}
                  className="min-w-0 cursor-pointer border-none bg-transparent p-0 text-left"
                >
                  <div
                    className={`relative aspect-video overflow-hidden rounded-[10px] outline-2 outline-offset-2 transition-all duration-[350ms] ${
                      on
                        ? "opacity-100 outline-primary"
                        : "opacity-55 outline-transparent saturate-[.55] hover:opacity-100 hover:saturate-100"
                    }`}
                  >
                    {it.image ? (
                      <Image
                        src={it.image}
                        alt=""
                        fill
                        sizes="200px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-navy">
                        <span
                          dir="rtl"
                          className="px-1 text-center font-kufi text-[13px] leading-tight text-accent"
                        >
                          {it.ar}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="mt-2.5 h-0.5 overflow-hidden rounded-sm bg-border">
                    {on && (
                      <span
                        key={`${i}-${cycle}`}
                        onAnimationEnd={() => go((idx + 1) % n)}
                        className="block h-full origin-left animate-[ds-fillbar_7s_linear_forwards] bg-primary"
                        style={{
                          animationPlayState: paused ? "paused" : "running",
                        }}
                      />
                    )}
                  </div>
                  <div
                    className={`mt-2 truncate font-mono text-[10.5px] tracking-[0.08em] ${on ? "text-ink" : "text-muted"}`}
                  >
                    {pad(i + 1)} · {it.subject}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <div className="grid">
            {items.map((it, i) => {
              const on = i === idx;
              return (
                <div
                  key={it.slug}
                  aria-hidden={!on}
                  className="transition-[opacity,transform,visibility] duration-[600ms] ease-[cubic-bezier(.2,.8,.2,1)] [grid-area:1/1]"
                  style={{
                    opacity: on ? 1 : 0,
                    transform: on ? "none" : "translateY(14px)",
                    visibility: on ? "visible" : "hidden",
                  }}
                >
                  <span className="font-mono text-xs tracking-[0.1em] text-muted">
                    {pad(i + 1)} / {pad(n)} · {it.subject}
                  </span>
                  <div
                    dir="rtl"
                    className="mt-[18px] text-left font-kufi text-[clamp(36px,4.4vw,58px)] leading-[1.2] text-accent"
                  >
                    {it.ar}
                  </div>
                  <div className="mt-3.5 text-[clamp(26px,2.8vw,36px)] leading-[1.08] font-semibold tracking-[-0.03em] text-ink">
                    {it.title}
                  </div>
                  {it.by && (
                    <div className="mt-2 text-[15px] text-muted">{it.by}</div>
                  )}
                  <p className="mt-[18px] max-w-[44ch] text-[16.5px] leading-[1.6] text-text">
                    {it.desc}
                  </p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {[
                      it.live ? "Live weekly" : "Recorded series",
                      it.duration,
                    ].map((c, j) => (
                      <span
                        key={c}
                        className={`rounded-full px-3 py-1.5 text-[12.5px] font-semibold ${j === 0 ? "bg-primary-soft text-primary" : "bg-mist text-ink"}`}
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                  <div className="mt-2.5 text-[13px] text-muted">
                    {it.schedule}
                  </div>
                  <div className="mt-7 flex flex-wrap items-center gap-2.5">
                    <JoinCommunityDialog courseTitle={it.title}>
                      <button
                        type="button"
                        tabIndex={on ? 0 : -1}
                        className="inline-flex h-[50px] cursor-pointer items-center gap-2.5 rounded-full bg-primary px-6 text-[15px] font-semibold text-primary-ink transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_30px_-14px_rgba(17,130,163,.75)]"
                      >
                        Enroll now <span aria-hidden>→</span>
                      </button>
                    </JoinCommunityDialog>
                    <Link
                      href={`/courses/${it.slug}`}
                      tabIndex={on ? 0 : -1}
                      className="inline-flex h-[50px] items-center rounded-full px-[18px] text-[15px] font-medium text-ink transition-colors hover:text-primary"
                    >
                      See what&apos;s inside
                    </Link>
                  </div>
                  <p className="mt-3 text-[13px] text-muted">
                    Fill a short form, then join the class group
                    on WhatsApp.
                  </p>
                </div>
              );
            })}
          </div>
          <div className="mt-8 flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => go((idx - 1 + n) % n)}
              aria-label="Previous course"
              className="h-[42px] w-[42px] rounded-full border border-border-strong text-[15px] text-ink transition-colors hover:border-primary hover:text-primary"
            >
              ←
            </button>
            <button
              type="button"
              onClick={() => go((idx + 1) % n)}
              aria-label="Next course"
              className="h-[42px] w-[42px] rounded-full border border-border-strong text-[15px] text-ink transition-colors hover:border-primary hover:text-primary"
            >
              →
            </button>
            <span className="ml-2 font-mono text-xs text-muted">
              {pad(idx + 1)} / {pad(n)}
            </span>
          </div>
        </div>
      </div>
    </>
  );
}
