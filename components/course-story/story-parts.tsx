import Image from "next/image";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { JoinCommunityDialog } from "@/components/community/join-community-dialog";
import { StoryBackdrop } from "./story-backdrop";
import { ScrollRise } from "./scroll-rise";
import styles from "./story.module.css";

export { styles };

// the carousels' two display faces, self-hosted so builds don't fetch them
const script = localFont({ src: "../../lib/fonts/great-vibes.ttf", variable: "--font-story-script", display: "swap" });
const arabic = localFont({ src: "../../lib/fonts/amiri.ttf", variable: "--font-story-arabic", display: "swap" });

/**
 * The frame every course story sits in. `name` picks the palette (see app/globals.css) and the folder
 * in public/assets/courses that holds the two scenes, night and light, as `scene` files.
 */
export function StoryShell({ name, scene = "svg", children }: { name: "tafsir" | "daa" | "hadith" | "wasitiyyah" | "arbaeen" | "tadmuriyyah" | "kids"; scene?: "svg" | "jpg"; children: ReactNode }) {
  return (
    <div data-story={name} className={`${styles.story} ${script.variable} ${arabic.variable}`}>
      <div className={styles.track}>
        <div className={styles.backdrop}>
          <StoryBackdrop night={`/assets/courses/${name}/night.${scene}`} light={`/assets/courses/${name}/light.${scene}`} />
        </div>
      </div>
      <ScrollRise />
      <div className={styles.content}>{children}</div>
    </div>
  );
}

export const Eyebrow = ({ children }: { children: ReactNode }) => (
  <p data-rise className={styles.eyebrow}>
    {children}
  </p>
);

/** One screen of the story. The copy sits high so the figure in the scene stays visible below it. */
export const Beat = ({ id, children }: { id?: string; children: ReactNode }) => (
  <section id={id} className={styles.beat}>
    <div className={styles.copy}>{children}</div>
  </section>
);

interface StartProps {
  eyebrow: string;
  headline: ReactNode;
  sub: ReactNode;
  banner: { src: string; alt: string; width: number; height: number };
  points: ReactNode[];
  closing: ReactNode;
  courseTitle: string;
  when: string;
  badge?: string;
}

/** The third slide: the course itself and the way to enroll. */
export function StoryStart({ eyebrow, headline, sub, banner, points, closing, courseTitle, when, badge = "Live course" }: StartProps) {
  return (
    <section id="story-start" className={styles.start}>
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 data-rise className={styles.headline}>
        {headline}
      </h2>
      <p data-rise className={styles.sub}>
        {sub}
      </p>
      <div data-rise className={styles.banner}>
        <Image {...banner} alt={banner.alt} sizes="(min-width: 880px) 820px, 100vw" />
        {badge && <span>{badge}</span>}
      </div>
      <ul className={styles.points}>
        {points.map((point, i) => (
          <li data-rise key={i}>
            <span>{point}</span>
          </li>
        ))}
      </ul>
      <p data-rise className={styles.closing}>
        {closing}
      </p>
      <div data-rise>
        <JoinCommunityDialog courseTitle={courseTitle}>
          <button type="button" className={styles.cta}>
            Enroll now <span aria-hidden>→</span>
          </button>
        </JoinCommunityDialog>
        <p className={styles.when}>{when}</p>
      </div>
    </section>
  );
}
