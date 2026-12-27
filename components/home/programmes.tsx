"use client";

import Link from "next/link";
import type { CSSProperties } from "react";
import { getBookingHref } from "@/lib/course-copy";
import { programmeArabic, programmeStyles } from "@/lib/data/home-v2";
import type { MentoredCourse } from "@/lib/types";
import { CardRail, railStyles } from "./card-rail";

/** Mentored programmes as a deck to shuffle through: four colour treatments cycled over the list. */
export function Programmes({ courses }: { courses: MentoredCourse[] }) {
  return (
    <div className="mt-10">
      <CardRail
        items={courses}
        keyOf={(c) => c.slug}
        look="deck"
        label="Mentored programmes"
        card={(c, _active, i) => {
          const s = programmeStyles[i % programmeStyles.length];
          return (
            <article style={{ background: s.bg, color: s.fg }} className="relative flex h-[520px] flex-col p-6 lg:p-8">
              <div
                aria-hidden
                className="absolute inset-0 [mask-image:radial-gradient(circle_at_0%_0%,#000_0%,transparent_70%)]"
                style={{
                  backgroundImage: `repeating-linear-gradient(45deg,${s.pat} 0 1px,transparent 1px 36px),repeating-linear-gradient(-45deg,${s.pat} 0 1px,transparent 1px 36px)`,
                }}
              />
              <div aria-hidden className={`absolute -top-[70px] -right-[60px] ${railStyles.drift}`} style={{ "--by": "46px" } as CSSProperties}>
                <div
                  className="size-[210px] lg:size-[240px]"
                  style={{ borderRadius: s.shape.radius, background: s.shape.bg, border: s.shape.border, transform: s.shape.rest }}
                />
              </div>

              <span className="relative max-w-[16ch] font-mono text-[11.5px] tracking-[0.1em] uppercase" style={{ color: s.meta }}>
                {c.category}
              </span>

              <div className="relative mt-auto">
                <div
                  dir="rtl"
                  lang="ar"
                  className={`w-fit font-kufi text-[clamp(30px,8vw,42px)] leading-[1.25] ${railStyles.drift}`}
                  style={{ color: s.ar, "--by": "-28px" } as CSSProperties}
                >
                  {programmeArabic[c.slug] ?? "علم"}
                </div>
                <h3 className="mt-4 text-[30px] leading-[1.02] font-extrabold tracking-[-0.035em] text-balance">
                  {/* the whole card opens the course; the button below sits above this link */}
                  <Link href={`/courses/${c.slug}`} className="after:absolute after:-inset-x-8 after:-top-[400px] after:-bottom-8">
                    {c.title}
                  </Link>
                </h3>
                <p className="mt-3 line-clamp-4 text-[14.5px] leading-[1.5]">{c.description}</p>
                <p className="mt-3 text-[13px] font-semibold" style={{ color: s.meta }}>
                  {c.meta.join(" · ")}
                </p>
                <Link
                  href={getBookingHref({ type: "paid", title: c.title })}
                  className="relative mt-5 flex h-[50px] items-center justify-center rounded-full text-[15px] font-semibold"
                  style={{ background: s.fg, color: s.fg === "#FFFFFF" ? "#0E2A47" : "#FFFFFF" }}
                >
                  Book a free demo
                </Link>
              </div>
            </article>
          );
        }}
      />
    </div>
  );
}
