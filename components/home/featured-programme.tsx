import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/ui/reveal";
import { getBookingHref } from "@/lib/course-copy";
import type { MentoredCourse } from "@/lib/types";

const ART = "/assets/courses/kids";

/** The flagship programme, alone and full width above the other mentored cards. */
export function FeaturedProgramme({ course }: { course: MentoredCourse }) {
  return (
    <Reveal className="mt-14">
      <article className="relative isolate flex min-h-[720px] flex-col overflow-hidden rounded-[20px] bg-[#0a1024] p-[clamp(22px,4vw,52px)] text-white shadow-[0_40px_80px_-40px_rgba(14,42,71,.7)] md:min-h-[540px] md:justify-center">
        <Image
          src={`${ART}/feature-mobile.jpg`}
          alt=""
          fill
          sizes="(min-width: 768px) 1px, 100vw"
          className="-z-20 object-cover object-bottom md:hidden"
        />
        <Image
          src={`${ART}/feature.jpg`}
          alt=""
          fill
          sizes="(min-width: 1200px) 1144px, (min-width: 768px) 100vw, 1px"
          className="-z-20 hidden object-cover object-right md:block"
        />
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(8,13,32,.95)_0%,rgba(8,13,32,.82)_42%,transparent_66%)] md:bg-[linear-gradient(90deg,rgba(8,13,32,.94)_0%,rgba(8,13,32,.8)_42%,transparent_72%)]"
        />

        <div className="flex flex-1 flex-col md:max-w-[560px] md:flex-none">
          <span className="font-mono text-[11.5px] tracking-[0.1em] text-[#8fd0e8] uppercase">
            {course.category} · {course.meta[0]}
          </span>
          <h3 className="mt-4 text-[clamp(30px,4.2vw,52px)] leading-[1.04] font-semibold tracking-[-0.035em] text-balance">
            {course.title}
            <span className="mt-2 block text-[0.62em] leading-[1.2] font-medium tracking-[-0.02em] text-[#f7dc93]">
              Raise them to stand firm.
            </span>
          </h3>
          <p className="mt-4 max-w-[46ch] text-[16px] leading-[1.6] text-white/85">
            {course.description}
          </p>

          <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-2 pt-8 md:mt-0">
            <Link
              href={getBookingHref({ type: "paid", title: course.title })}
              className="inline-flex h-[54px] w-full items-center justify-center rounded-full bg-[#e9b949] px-8 text-[16px] font-semibold text-[#0d1a38] transition-transform duration-200 hover:-translate-y-0.5 sm:w-auto"
            >
              Book a free demo
            </Link>
            <Link
              href={`/courses/${course.slug}`}
              className="inline-flex h-11 w-full items-center justify-center text-[15px] font-medium text-white underline-offset-4 [text-shadow:0_1px_8px_#080d20] hover:underline sm:w-auto"
            >
              See what they&rsquo;ll learn
            </Link>
          </div>
        </div>
      </article>
    </Reveal>
  );
}
