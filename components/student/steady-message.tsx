"use client";

import localFont from "next/font/local";
import { useEffect, useRef, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import css from "./steady-message.module.css";

const arabic = localFont({ src: "../../lib/fonts/amiri.ttf", display: "swap", preload: false });

/** Change this to show a new message to everyone again. */
const MESSAGE = "steady-1";

const DAYS = 30;
const JOURNEY_MS = 4200;
const MAX_LAMPS = 12;

/** The road over the dunes: thirty stops, one for each day of the ride. */
const road = Array.from({ length: DAYS }, (_, i) => {
  const x = 36 + i * 12.2;
  return { x, y: 214 - 9 * Math.sin(x / 42) };
});

/** One night, in three moments: the student's lamps, the journey, and daybreak over the town. */
function Scene({ step, weeks }: { step: number; weeks: number }) {
  const traveller = useRef<SVGGElement>(null);
  const lamps = Math.min(weeks, MAX_LAMPS);

  useEffect(() => {
    if (step !== 1 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ride = traveller.current?.animate(
      road.map((p) => ({ transform: `translate(${p.x}px, ${p.y}px)` })),
      { duration: JOURNEY_MS, fill: "backwards" },
    );
    return () => ride?.cancel();
  }, [step]);

  const end = road[DAYS - 1];

  return (
    <svg viewBox="0 0 480 260" aria-hidden="true" className={css.scene} data-step={step}>
      <defs>
        <linearGradient id="steady-night" x2="0" y2="1">
          <stop stopColor="#081226" />
          <stop offset="1" stopColor="#1d3a6b" />
        </linearGradient>
        <linearGradient id="steady-dawn" x2="0" y2="1">
          <stop stopColor="#2c4c86" />
          <stop offset=".55" stopColor="#d98d63" />
          <stop offset="1" stopColor="#f7d58c" />
        </linearGradient>
        <radialGradient id="steady-glow">
          <stop stopColor="#ffd97a" stopOpacity=".85" />
          <stop offset="1" stopColor="#ffd97a" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="480" height="260" fill="url(#steady-night)" />
      <rect width="480" height="260" fill="url(#steady-dawn)" className={css.dawn} />
      <g fill="#fff" className={css.stars}>
        {[[40, 40], [96, 84], [150, 28], [206, 66], [262, 24], [318, 78], [352, 34], [446, 96], [70, 128], [240, 116]].map(([x, y], i) => (
          <circle key={x} cx={x} cy={y} r={i % 3 ? 1.3 : 2} style={{ animationDelay: `${i * 230}ms` }} />
        ))}
      </g>
      <path d="M52 34a20 20 0 1 0 15 33 24 24 0 0 1-15-33Z" fill="#f7dc93" className={css.moon} />
      <circle cx="404" cy="196" r="30" fill="#fff0c0" className={css.sun} />

      <path d="M0 196c70-34 130-30 196-6s150 22 284-14v84H0Z" fill="#2b4170" />
      {/* the town at the end of the road */}
      <g>
        <g fill="#0e1c3a">
          <path d="M368 204v-32h20v32zM392 204v-24h36v24zM432 204v-38h12v38z" />
          <path d="M392 181c0-14 11-19 18-29 7 10 18 15 18 29ZM430 167l8-15 8 15z" />
        </g>
        <g fill="#ffd97a" className={css.windows}>
          <path d="M375 181h6v8h-6zM405 188h10v16h-10zM436 174h4v7h-4z" />
        </g>
      </g>
      <path d="M0 222c90-22 170-8 250-6s150-20 230-12v56H0Z" fill="#16264a" />

      {step === 0 && (
        <g>
          {Array.from({ length: lamps }, (_, i) => {
            const x = 240 + (i - (lamps - 1) / 2) * Math.min(62, 400 / lamps);
            const drop = 58 + (i % 2) * 26;
            return (
              <g key={i} className={css.lamp} style={{ animationDelay: `${300 + i * 260}ms` }}>
                <path d={`M${x} 0V${drop}`} stroke="#8fa4cc" strokeWidth="1.5" />
                <circle cx={x} cy={drop + 18} r="34" fill="url(#steady-glow)" />
                <path d={`M${x - 9} ${drop + 7}q9-14 18 0z`} fill="#e9b949" />
                <path d={`M${x - 8} ${drop + 7}h16l3 21h-22z`} fill="#fff0c0" />
                <path d={`M${x - 12} ${drop + 28}h24v5h-24z`} fill="#e9b949" />
              </g>
            );
          })}
        </g>
      )}

      {step === 1 && (
        <g>
          {road.map((p, i) => (
            <circle
              key={p.x}
              cx={p.x}
              cy={p.y + 13}
              r="2.4"
              fill="#f7dc93"
              className={css.day}
              style={{ animationDelay: `${(i * JOURNEY_MS) / (DAYS - 1)}ms` }}
            />
          ))}
          <g ref={traveller} transform={`translate(${end.x} ${end.y})`}>
            <circle r="30" fill="url(#steady-glow)" />
            <path d="M-6-9q6-9 12 0z" fill="#e9b949" />
            <path d="M-5-9H5L7 5H-7z" fill="#fff0c0" />
            <path d="M-8 5H8v4H-8z" fill="#e9b949" />
          </g>
        </g>
      )}
    </svg>
  );
}

const hadith = "أَحَبُّ الأَعْمَالِ إِلَى اللَّهِ أَدْوَمُهَا وَإِنْ قَلَّ".split(" ");

/**
 * A few words for students who have kept up with every class for three weeks or more. It opens by
 * itself on the portal home, once per student on each device.
 */
export function SteadyMessage({ studentId, firstName, weeks }: { studentId: number; firstName: string; weeks: number }) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const key = `almahdrah:${MESSAGE}:${studentId}`;

  useEffect(() => {
    const t = window.setTimeout(() => {
      try {
        if (!localStorage.getItem(key)) setOpen(true);
      } catch {
        // storage is blocked: we couldn't remember it was read, so don't show it on every visit
      }
    }, 700);
    return () => window.clearTimeout(t);
  }, [key]);

  const close = () => {
    setOpen(false);
    try {
      localStorage.setItem(key, new Date().toISOString());
    } catch {}
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !next && close()}>
      <DialogContent
        // a stray tap outside shouldn't lose the message; the close button and Esc still work
        onInteractOutside={(e) => e.preventDefault()}
        className="max-h-[calc(100svh-2rem)] max-w-[480px] overflow-y-auto p-0 sm:p-0 [&>button]:bg-black/35 [&>button]:text-white [&>button]:hover:bg-black/55 [&>button]:hover:text-white"
      >
        <Scene step={step} weeks={weeks} />

        <div key={step} aria-live="polite" className={`${css.words} px-6 pt-6 text-center sm:px-9`}>
          {step === 0 && (
            <>
              <DialogTitle className="text-[25px] leading-[1.2] normal-case">
                MashaAllah, {firstName}. {weeks} weeks in a row.
              </DialogTitle>
              <p dir="rtl" lang="ar" className={`${arabic.className} mt-4 text-[27px] leading-[1.8] text-ink`}>
                {hadith.map((word, i) => (
                  <span key={i} className={css.word} style={{ animationDelay: `${900 + i * 240}ms` }}>
                    {word}{" "}
                  </span>
                ))}
              </p>
              <DialogDescription className="text-[16px] leading-[1.55] text-ink">
                &ldquo;The most beloved deeds to Allah are the most consistent, even if they are few.&rdquo;
              </DialogDescription>
              <p className="mt-2 text-[13px] text-muted">The Prophet ﷺ · Bukhari &amp; Muslim</p>
            </>
          )}
          {step === 1 && (
            <>
              <DialogTitle className="text-[25px] leading-[1.2] normal-case">A month&rsquo;s ride, for one hadith</DialogTitle>
              <DialogDescription className="mt-3 text-[16px] leading-[1.6]">
                Jabir ibn &lsquo;Abdullah heard that a man in Sham knew a hadith he had not heard himself. He bought a camel and
                rode for a month to reach &lsquo;Abdullah ibn Unays and hear it from him.
              </DialogDescription>
              <p className="mt-3 text-[16px] leading-[1.6] font-semibold text-ink">
                Every class you turn up for is a step on that same road.
              </p>
              <p className="mt-2 text-[13px] text-muted">Al-Bukhari, al-Adab al-Mufrad · mentioned in his Sahih</p>
            </>
          )}
          {step === 2 && (
            <>
              <DialogTitle className="text-[25px] leading-[1.2] normal-case">More is on the way for you</DialogTitle>
              <DialogDescription className="mt-3 text-[16px] leading-[1.6]">
                We are adding more features to your portal, to make it more useful for your learning. Students who keep showing
                up, like you, are the reason we are building them.
              </DialogDescription>
              <p className="mt-3 text-[16px] leading-[1.6] font-semibold text-ink">
                May Allah keep you steady and put barakah in your knowledge.
              </p>
            </>
          )}
        </div>

        <div className="flex items-center justify-between gap-4 px-6 pt-6 pb-6 sm:px-9 sm:pb-8">
          <span className="flex gap-1.5" role="img" aria-label={`Part ${step + 1} of 3`}>
            {[0, 1, 2].map((i) => (
              <span key={i} className={`h-[7px] rounded-full transition-all duration-300 ${i === step ? "w-6 bg-primary" : "w-[7px] bg-border-strong"}`} />
            ))}
          </span>
          <button
            type="button"
            onClick={() => (step < 2 ? setStep(step + 1) : close())}
            className="h-12 cursor-pointer rounded-full bg-primary px-7 text-[15px] font-semibold text-white transition-[filter] hover:brightness-[1.07]"
          >
            {["Hear a story", "One more thing", "Continue learning"][step]}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
