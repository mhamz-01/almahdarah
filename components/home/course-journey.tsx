"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { JoinCommunityDialog } from "@/components/community/join-community-dialog";
import type { FreeItem } from "./free-library";

interface Scene {
  /** how a visitor would say it: the chip they tap */
  ask: string;
  /** the opening line of the course's own page, and the words it sets in gold */
  line: string;
  turn: string;
  folder: string;
  ext: "jpg" | "svg";
  /** the colours of that course's page */
  bg: string;
  accent: string;
}

const scenes: Record<string, Scene> = {
  "quran-tafsir": {
    ask: "I read, but don\u2019t understand",
    line: "I\u2019ve finished it every Ramadan.",
    turn: "But never understood it.",
    folder: "tafsir",
    ext: "jpg",
    bg: "#04140f",
    accent: "#d9b45a",
  },
  "umdat-al-ahkam": {
    ask: "Am I praying right?",
    line: "Every video says something different.",
    turn: "Who do I follow?",
    folder: "hadith",
    ext: "svg",
    bg: "#1a090c",
    accent: "#eaa65c",
  },
  "arabic-language": {
    ask: "I keep falling back",
    line: "I tried everything.",
    turn: "It only got worse.",
    folder: "daa",
    ext: "svg",
    bg: "#071222",
    accent: "#e8b54a",
  },
  "aqeedah-at-tadmuriyyah": {
    ask: "I can\u2019t answer their doubts",
    line: "They asked me why,",
    turn: "and I had no answer.",
    folder: "tadmuriyyah",
    ext: "jpg",
    bg: "#0b0a1f",
    accent: "#d8b46a",
  },
  "aqeedah-al-wasitiyyah": {
    ask: "What should I believe?",
    line: "Everyone says something else about Allah.",
    turn: "Who is right?",
    folder: "wasitiyyah",
    ext: "svg",
    bg: "#08172c",
    accent: "#e2bd62",
  },
  "arbaeen-nawawi": {
    ask: "Where do I start?",
    line: "There\u2019s so much to learn.",
    turn: "Where do I even start?",
    folder: "arbaeen",
    ext: "svg",
    bg: "#061c20",
    accent: "#e2bd62",
  },
};

/** slides `child` to the middle of its own row, without moving the page */
function centre(row: HTMLElement | null, i: number) {
  const child = row?.children[i] as HTMLElement | undefined;
  if (row && child) row.scrollTo({ left: child.offsetLeft - (row.clientWidth - child.offsetWidth) / 2, behavior: "smooth" });
}

/**
 * Phones and tablets: the visitor picks the thought that sounds like theirs, and each course is a full
 * scene from its own page rather than a card. The scene in front turns from night to light.
 */
export function CourseJourney({ items }: { items: FreeItem[] }) {
  const courses = items.filter((it) => scenes[it.slug]);
  const [current, setCurrent] = useState(0);
  const chips = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLUListElement>(null);

  const onScroll = () => {
    const el = track.current;
    if (!el) return;
    const middle = el.scrollLeft + el.clientWidth / 2;
    const gaps = Array.from(el.children, (c) => {
      const card = c as HTMLElement;
      return Math.abs(card.offsetLeft + card.offsetWidth / 2 - middle);
    });
    const next = gaps.indexOf(Math.min(...gaps));
    if (next !== current) {
      setCurrent(next);
      centre(chips.current, next);
    }
  };

  return (
    <div className="mt-9 lg:hidden">
      <p className="text-[15px] font-semibold text-ink">Which one sounds like you?</p>
      <div
        ref={chips}
        className="relative -mx-7 mt-3 flex gap-2 overflow-x-auto px-7 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {courses.map((it, i) => (
          <button
            key={it.slug}
            type="button"
            aria-pressed={i === current}
            onClick={() => centre(track.current, i)}
            className={`h-11 flex-none cursor-pointer rounded-full border px-4 text-[14px] font-medium transition-colors ${
              i === current ? "border-primary bg-primary text-primary-ink" : "border-border-strong text-ink"
            }`}
          >
            {scenes[it.slug].ask}
          </button>
        ))}
      </div>

      <ul
        ref={track}
        onScroll={onScroll}
        className="relative -mx-7 mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {courses.map((it, i) => {
          const s = scenes[it.slug];
          const art = `/assets/courses/${s.folder}`;
          return (
            <li
              key={it.slug}
              style={{ background: s.bg }}
              className="relative flex h-[clamp(580px,80svh,680px)] w-[calc(100%-20px)] flex-none snap-center flex-col overflow-hidden rounded-[26px] text-center text-white sm:w-[400px]"
            >
              {/* the scene stops above the course details, so its figure is never hidden behind them */}
              <div aria-hidden className="absolute inset-x-0 top-0 bottom-[186px]">
                <Image src={`${art}/night.${s.ext}`} alt="" fill sizes="(min-width:640px) 400px, 100vw" className="object-cover object-bottom" />
                <Image
                  src={`${art}/light.${s.ext}`}
                  alt=""
                  fill
                  sizes="(min-width:640px) 400px, 100vw"
                  className={`object-cover object-bottom transition-opacity duration-[1600ms] motion-reduce:transition-none ${
                    i === current ? "opacity-100 delay-[1800ms]" : "opacity-0"
                  }`}
                />
                <div
                  className="absolute inset-0"
                  style={{ background: `linear-gradient(180deg, ${s.bg}e6 0%, ${s.bg}99 30%, transparent 52%, transparent 80%, ${s.bg} 100%)` }}
                />
              </div>

              <Link href={`/courses/${it.slug}`} className="relative block flex-1 px-5 pt-7">
                <span className="font-mono text-[10.5px] tracking-[0.18em] uppercase opacity-80">
                  {it.live ? "Live every week" : "Recorded series"}
                </span>
                <span className="mt-3 block text-[27px] leading-[1.2] font-light tracking-[-0.02em] text-balance [text-shadow:0_2px_14px_rgba(0,0,0,.6)]">
                  &ldquo;{s.line}{" "}
                  <span className="font-medium" style={{ color: s.accent }}>
                    {s.turn}
                  </span>
                  &rdquo;
                </span>
              </Link>

              <div className="relative px-5 pb-3">
                <h3 className="text-[21px] leading-[1.2] font-semibold text-white">{it.title}</h3>
                <p className="mt-1 text-[12.5px] text-white/75">{it.schedule}</p>
                <JoinCommunityDialog courseTitle={it.title}>
                  <button
                    type="button"
                    style={{ background: s.accent, color: s.bg }}
                    className="mt-4 flex h-[52px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-full text-[15.5px] font-semibold active:brightness-95"
                  >
                    Enroll now <span aria-hidden>→</span>
                  </button>
                </JoinCommunityDialog>
                <Link href={`/courses/${it.slug}`} className="mt-1 flex h-11 items-center justify-center text-[14px] font-medium text-white/90">
                  Read the full story
                </Link>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
