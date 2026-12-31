"use client";

import Link from "next/link";
import { getBookingHref } from "@/lib/course-copy";
import { programmeArabic, programmeStyles } from "@/lib/data/home-v2";
import type { MentoredCourse } from "@/lib/types";
import { CardRail } from "./card-rail";

/** Mentored programmes as a row to swipe through: four colour treatments cycled over the list. */
export function Programmes({ courses }: { courses: MentoredCourse[] }) {
  return (
    <div className="mt-10">
      <CardRail
        items={courses}
        keyOf={(c) => c.slug}
        look="deck"
        label="Mentored programmes"
        loop
        card={(c, _active, i) => {
          const s = programmeStyles[i % programmeStyles.length];
          return (
            <article style={{ background: s.bg, color: s.fg }} className="relative isolate flex h-[490px] flex-col p-6 lg:p-8">
              <div
                aria-hidden
                className="absolute inset-0 -z-10 [mask-image:radial-gradient(circle_at_0%_0%,#000_0%,transparent_70%)]"
                style={{
                  backgroundImage: `repeating-linear-gradient(45deg,${s.pat} 0 1px,transparent 1px 36px),repeating-linear-gradient(-45deg,${s.pat} 0 1px,transparent 1px 36px)`,
                }}
              />
              <div
                aria-hidden
                className="absolute -top-[60px] -right-[50px] -z-10 size-[180px] lg:size-[200px]"
                style={{ borderRadius: s.shape.radius, background: s.shape.bg, border: s.shape.border, transform: s.shape.rest }}
              />

              {/* fixed height, so the Arabic and the title start on the same line on every card */}
              <span className="block h-[104px] flex-none max-w-[16ch] font-mono text-[11.5px] tracking-[0.1em] uppercase" style={{ color: s.meta }}>
                {c.category}
              </span>

              <div dir="rtl" lang="ar" className="w-fit font-kufi text-[clamp(30px,8vw,40px)] leading-[1.25]" style={{ color: s.ar }}>
                {programmeArabic[c.slug] ?? "علم"}
              </div>
              <h3 className="mt-4 text-[28px] leading-[1.05] font-extrabold tracking-[-0.035em] text-balance">
                {/* the whole card opens the course; the button below sits above this link */}
                <Link href={`/courses/${c.slug}`} className="after:absolute after:inset-0">
                  {c.title}
                </Link>
              </h3>
              <p className="mt-3 line-clamp-4 text-[14.5px] leading-[1.5]">{c.description}</p>
              <p className="mt-auto pt-3 text-[13px] font-semibold" style={{ color: s.meta }}>
                {c.meta.join(" · ")}
              </p>
              <Link
                href={getBookingHref({ type: "paid", title: c.title })}
                className="relative z-10 mt-4 flex h-[50px] flex-none items-center justify-center rounded-full text-[15px] font-semibold"
                style={{ background: s.fg, color: s.fg === "#FFFFFF" ? "#0E2A47" : "#FFFFFF" }}
              >
                Book a free demo
              </Link>
            </article>
          );
        }}
      />
    </div>
  );
}
