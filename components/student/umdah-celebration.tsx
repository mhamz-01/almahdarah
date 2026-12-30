"use client";

import localFont from "next/font/local";
import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import css from "./umdah-celebration.module.css";

const arabic = localFont({ src: "../../lib/fonts/amiri.ttf", display: "swap", preload: false });

const STARS = [[42, 38], [92, 86], [148, 30], [196, 62], [300, 26], [338, 74], [392, 36], [444, 82], [66, 132], [420, 128]];
const SPECKS = [[186, 196], [208, 188], [226, 200], [240, 184], [256, 198], [274, 188], [296, 196]];

/** An open book giving off light at dusk; on the second step the sun comes up behind it. */
function Scene({ step = 0, className = "" }: { step?: number; className?: string }) {
  const id = useId();
  return (
    <svg viewBox="0 0 480 260" preserveAspectRatio="xMidYMax slice" aria-hidden="true" className={`${css.scene} ${className}`} data-step={step}>
      <defs>
        <linearGradient id={`${id}dusk`} x2="0" y2="1">
          <stop stopColor="#2a0b10" />
          <stop offset="1" stopColor="#8c3a2c" />
        </linearGradient>
        <linearGradient id={`${id}dawn`} x2="0" y2="1">
          <stop stopColor="#8f3b35" />
          <stop offset=".6" stopColor="#e2934f" />
          <stop offset="1" stopColor="#fbdc97" />
        </linearGradient>
        <linearGradient id={`${id}ray`} x1="0" y1="1" x2="0" y2="0">
          <stop stopColor="#ffe3a0" stopOpacity=".75" />
          <stop offset="1" stopColor="#ffe3a0" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}page`} x2="0" y2="1">
          <stop stopColor="#fffaf0" />
          <stop offset="1" stopColor="#f3d9a4" />
        </linearGradient>
      </defs>

      <rect width="480" height="260" fill={`url(#${id}dusk)`} />
      <rect width="480" height="260" fill={`url(#${id}dawn)`} className={css.dawn} />
      <g fill="#ffeecb" className={css.stars}>
        {STARS.map(([x, y], i) => (
          <circle key={x} cx={x} cy={y} r={i % 3 ? 1.3 : 2} style={{ animationDelay: `${i * 230}ms` }} />
        ))}
      </g>
      <circle cx="240" cy="140" r="46" fill="#ffe9b0" className={css.sun} />

      <path d="M0 190c80-32 150-22 240-6s160 14 240-14v90H0Z" fill="#6b2724" />
      <path d="M0 220c90-20 160-8 240-2s160-12 240-10v52H0Z" fill="#421519" />

      <g className={css.rays} fill={`url(#${id}ray)`}>
        <path d="M232 206 150 44h42zM238 206 214 26h52l-24 180zM248 206l40-162h42z" />
      </g>
      <g fill="#fff3cf">
        {SPECKS.map(([x, y], i) => (
          <circle key={x} cx={x} cy={y} r={i % 2 ? 1.6 : 2.3} className={css.speck} style={{ animationDelay: `${i * 780}ms` }} />
        ))}
      </g>

      {/* the book on its stand */}
      <path d="M196 252 278 222M284 252l-82-30" stroke="#d99a4e" strokeWidth="7" strokeLinecap="round" />
      <path d="M240 232c-26-15-58-17-88-9l8-37c28-7 56-4 80 11 24-15 52-18 80-11l8 37c-30-8-62-6-88 9Z" fill="#c07a35" />
      <path d="M240 225c-24-13-52-15-79-8l8-34c25-5 49-1 71 13 22-14 46-18 71-13l8 34c-27-7-55-5-79 8Z" fill={`url(#${id}page)`} />
      <path d="M240 196v29" stroke="#c99a55" strokeWidth="1.5" />
      <g stroke="#b98b4d" strokeWidth="1.6" strokeLinecap="round" fill="none" opacity=".7">
        <path d="M177 191c19-3 37 0 53 8M175 199c20-3 38 0 55 8M173 207c21-3 40 0 57 8M303 191c-19-3-37 0-53 8M305 199c-20-3-38 0-55 8M307 207c-21-3-40 0-57 8" />
      </g>
    </svg>
  );
}

const hadith = "مَنْ يُرِدِ اللَّهُ بِهِ خَيْرًا يُفَقِّهْهُ فِي الدِّينِ".split(" ");

const NEXT_STEPS = [
  ["Act on one hadith", "Pick one ruling you learned and practise it this week."],
  ["Go back over it", "A few minutes with your notes keeps the book with you."],
  ["Pass it on", "Teach one hadith to someone at home."],
];

interface UmdahCelebrationProps {
  studentId: number;
  firstName: string;
  /** Changes at every sign-in, so the message opens once after each one. */
  lastLoginAt: string | null;
  courseHref: string | null;
}

/** The home banner for the week, and the message that opens by itself after signing in. */
export function UmdahCelebration({ studentId, firstName, lastLoginAt, courseHref }: UmdahCelebrationProps) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const key = `almahdrah:umdah-complete:${studentId}`;
  const login = lastLoginAt ?? "first";

  useEffect(() => {
    const t = window.setTimeout(() => {
      try {
        if (localStorage.getItem(key) !== login) setOpen(true);
      } catch {
        // storage is blocked: we couldn't remember it was read; the banner still opens it
      }
    }, 700);
    return () => window.clearTimeout(t);
  }, [key, login]);

  const close = () => {
    setOpen(false);
    try {
      localStorage.setItem(key, login);
    } catch {}
  };

  return (
    <>
      <section aria-labelledby="umdah-banner" className={`${css.banner} relative mt-6 overflow-hidden rounded-[22px] text-white shadow-[var(--shadow-md)]`}>
        <div className={`${css.bannerArt} absolute inset-y-0 right-0 hidden w-[46%] sm:block`}>
          <Scene className="h-full" />
        </div>
        <div className="relative px-6 py-7 sm:max-w-[62%] sm:px-8 sm:py-8">
          <p lang="ar" dir="rtl" className={`${arabic.className} text-left text-[30px] leading-[1.5] text-[#f7d9a8]`}>
            عُمْدَةُ الأَحْكَامِ
          </p>
          <h2 id="umdah-banner" className="mt-1 font-display text-[clamp(22px,2.6vw,29px)] leading-[1.15] text-white">
            Alhamdulillah, we completed <span className="whitespace-nowrap">&lsquo;Umdat al-Ahkam</span>
          </h2>
          <p className="mt-2.5 text-[15px] leading-[1.55] text-white/85">
            From the first hadith to the last. May Allah accept it from you, {firstName}, and let you live by what you learned.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setStep(0);
                setOpen(true);
              }}
              className="h-11 cursor-pointer rounded-full bg-[#f7d9a8] px-5 text-[14px] font-semibold text-[#3a1216] transition-[filter] hover:brightness-105"
            >
              Read your message
            </button>
            {courseHref && (
              <Link
                href={courseHref}
                className="flex h-11 items-center rounded-full border border-white/40 bg-[#3a1216]/30 px-5 text-[14px] font-semibold text-white transition-colors hover:bg-[#3a1216]/60"
              >
                Revisit the lessons
              </Link>
            )}
          </div>
        </div>
      </section>

      <Dialog open={open} onOpenChange={(next) => !next && close()}>
        <DialogContent
          // a stray tap outside shouldn't lose the message; the close button and Esc still work
          onInteractOutside={(e) => e.preventDefault()}
          className="flex max-h-[calc(100svh-2rem)] max-w-[480px] flex-col overflow-hidden p-0 sm:p-0 [&>button]:bg-black/35 [&>button]:text-white [&>button]:hover:bg-black/55 [&>button]:hover:text-white"
        >
          {/* the art gives way on short screens; only the words scroll, never the button */}
          <Scene step={step} className="max-h-[30svh] shrink-0" />

          <div key={step} aria-live="polite" className={`${css.words} ${css.scroll} min-h-0 overflow-y-auto px-6 pt-6 pb-1 text-center sm:px-9`}>
            {step === 0 ? (
              <>
                <DialogTitle className="text-[25px] leading-[1.2] normal-case">Mabrook, {firstName}! The book is complete.</DialogTitle>
                <DialogDescription className="mt-3 text-[16px] leading-[1.6]">
                  Alhamdulillah, together we have finished &lsquo;Umdat al-Ahkam: hadith from Bukhari and Muslim on how we worship
                  and live.
                </DialogDescription>
                <p dir="rtl" lang="ar" className={`${arabic.className} mt-3 text-[26px] leading-[1.8] text-ink`}>
                  {hadith.map((word, i) => (
                    <span key={i} className={css.word} style={{ animationDelay: `${900 + i * 220}ms` }}>
                      {word}{" "}
                    </span>
                  ))}
                </p>
                <p className="text-[16px] leading-[1.55] text-ink">
                  &ldquo;Whoever Allah wants good for, He gives understanding of the religion.&rdquo;
                </p>
                <p className="mt-2 text-[13px] text-muted">The Prophet ﷺ · Bukhari &amp; Muslim</p>
              </>
            ) : (
              <>
                <DialogTitle className="text-[25px] leading-[1.2] normal-case">Now let it stay with you</DialogTitle>
                <DialogDescription className="mt-3 text-[16px] leading-[1.6]">
                  The book opens with &ldquo;Actions are only by intentions.&rdquo; Renew yours, and carry on.
                </DialogDescription>
                <ul className="mt-4 divide-y divide-border text-left">
                  {NEXT_STEPS.map(([title, text]) => (
                    <li key={title} className="py-3">
                      <p className="text-[15px] font-semibold text-ink">{title}</p>
                      <p className="text-[14px] leading-[1.5] text-text">{text}</p>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>

          <div className="flex items-center justify-between shrink-0 gap-4 px-6 pt-4 pb-5 sm:px-9 sm:pb-7">
            <span className="flex gap-1.5" role="img" aria-label={`Part ${step + 1} of 2`}>
              {[0, 1].map((i) => (
                <span key={i} className={`h-[7px] rounded-full transition-all duration-300 ${i === step ? "w-6 bg-primary" : "w-[7px] bg-border-strong"}`} />
              ))}
            </span>
            <button
              type="button"
              onClick={() => (step === 0 ? setStep(1) : close())}
              className="h-12 cursor-pointer rounded-full bg-primary px-7 text-[15px] font-semibold text-white transition-[filter] hover:brightness-[1.07]"
            >
              {step === 0 ? "What comes next" : "Keep learning"}
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
