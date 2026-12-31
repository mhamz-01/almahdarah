"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { JoinCommunityDialog } from "@/components/community/join-community-dialog";
import { CardRail } from "./card-rail";
import { CourseArt } from "./course-art";
import { scenes } from "./course-scenes";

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

/** The thoughts a visitor might recognise as their own; picking one brings its course forward. */
function Thoughts({ items, current, settled, go }: { items: FreeItem[]; current: number; settled: number; go: (i: number) => void }) {
  const row = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = row.current;
    const chip = el?.children[settled] as HTMLElement | undefined;
    if (el && chip) el.scrollTo({ left: chip.offsetLeft - (el.clientWidth - chip.offsetWidth) / 2, behavior: "smooth" });
  }, [settled]);

  return (
    <div className="mt-10 lg:mt-12">
      <p className="text-[16px] font-semibold text-ink lg:text-center">Which one sounds like you?</p>
      <div
        ref={row}
        className="relative -mx-7 mt-3 flex gap-2 overflow-x-auto px-7 pb-1 [scrollbar-width:none] lg:mx-0 lg:flex-wrap lg:justify-center lg:px-0 [&::-webkit-scrollbar]:hidden"
      >
        {items.map((it, i) => (
          <button
            key={it.slug}
            type="button"
            aria-pressed={i === current}
            onClick={() => go(i)}
            className={`h-11 flex-none cursor-pointer rounded-full border px-4 text-[14px] font-medium transition-colors ${
              i === current ? "border-primary bg-primary text-primary-ink" : "border-border-strong text-ink hover:border-primary"
            }`}
          >
            {scenes[it.slug].ask}
          </button>
        ))}
      </div>
    </div>
  );
}

/** The free courses as a gallery of scenes. The one in front turns from night to light. */
export function FreeLibrary({ items }: { items: FreeItem[] }) {
  const courses = items.filter((it) => scenes[it.slug]);

  return (
    <CardRail
      items={courses}
      keyOf={(it) => it.slug}
      look="gallery"
      label="Free courses"
      above={Thoughts}
      card={(it, active) => {
        const s = scenes[it.slug];
        return (
          <article style={{ background: s.bg }} className="relative flex h-[clamp(560px,78svh,640px)] flex-col text-center text-white">
            {/* the scene stops above the course details, so its figure is never hidden behind them */}
            <div aria-hidden className="absolute inset-x-0 top-0 bottom-[186px]">
              <CourseArt scene={s} active={active} sizes="(min-width:1024px) 460px, 80vw" />
              <div
                className="absolute inset-0"
                style={{ background: `linear-gradient(180deg, ${s.bg}e6 0%, ${s.bg}99 30%, transparent 52%, transparent 80%, ${s.bg} 100%)` }}
              />
            </div>

            <Link href={`/courses/${it.slug}`} className="relative block flex-1 px-5 pt-7 lg:px-9 lg:pt-9">
              <span className="font-mono text-[10.5px] tracking-[0.18em] uppercase opacity-80">
                {it.live ? "Live every week" : "Recorded series"}
              </span>
              <span className="mt-3 block text-[26px] leading-[1.2] font-light tracking-[-0.02em] text-balance [text-shadow:0_2px_14px_rgba(0,0,0,.6)] lg:text-[32px]">
                &ldquo;{s.line}{" "}
                <span className="font-medium" style={{ color: s.accent }}>
                  {s.turn}
                </span>
                &rdquo;
              </span>
            </Link>

            <div className="relative px-5 pb-3 lg:px-9">
              <h3 className="text-[21px] leading-[1.2] font-semibold text-white">{it.title}</h3>
              <p className="mt-1 text-[12.5px] text-white/75">{it.schedule}</p>
              <JoinCommunityDialog courseTitle={it.title}>
                <button
                  type="button"
                  style={{ background: s.accent, color: s.bg }}
                  className="mt-4 flex h-[52px] w-full cursor-pointer items-center justify-center rounded-full text-[15.5px] font-semibold active:brightness-95"
                >
                  Enroll now
                </button>
              </JoinCommunityDialog>
              <Link href={`/courses/${it.slug}`} className="mt-1 flex h-11 items-center justify-center text-[14px] font-medium text-white/90 hover:underline">
                Read the full story
              </Link>
            </div>
          </article>
        );
      }}
    />
  );
}
