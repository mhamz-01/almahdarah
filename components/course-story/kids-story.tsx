import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Reveal } from "@/components/ui/reveal";
import { getBookingHref } from "@/lib/course-copy";
import type { CourseDetail } from "@/lib/types";
import { Beat, Eyebrow, StoryShell, styles } from "./story-parts";
import { KidsBookBar } from "./kids-book-bar";
import { kidsArt } from "./kids-art";
import kids from "./kids.module.css";

const ART = "/assets/courses/kids";

const pillars = [
  { Art: kidsArt.quran, title: "Qur'an & Tajweed", text: "From the first letter to reading it correctly." },
  { Art: kidsArt.studies, title: "Islamic studies", text: "Who Allah is, how we pray, and the du'as of every day." },
  { Art: kidsArt.manners, title: "Manners & character", text: "Honesty, kindness and respect, practised at home." },
  { Art: kidsArt.identity, title: "Muslim identity", text: "Knowing who they are, wherever they are." },
];

const path = [
  { title: "Letters", text: "reading Arabic" },
  { title: "Tajweed", text: "reciting it right" },
  { title: "Short surahs", text: "for their salah" },
  { title: "Character", text: "manners & identity" },
];

const questions = [
  { q: "Will my child get one teacher, one-to-one?", a: "Yes. Someone who knows their name and their level." },
  { q: "Are the lessons short enough for a 6\u2060–\u206010 year old?", a: "Yes. Focused sessions that fit their attention span." },
  { q: "Will I see their progress?", a: "Yes. Clear updates, so you always know where they stand." },
  { q: "Is it more than just reading?", a: "Yes. Manners, character and a confident Muslim identity." },
];

/** The children's programme, told to a busy parent. Every road leads to the free demo. */
export function KidsStory({ course, children }: { course: CourseDetail; children: ReactNode }) {
  const href = getBookingHref(course);
  const book = (
    <Link href={href} className={`${styles.cta} ${kids.book}`}>
      Book a free demo
    </Link>
  );

  return (
    <StoryShell name="kids" scene="jpg">
      {/* the opening: laid out like the post, with the boy standing between the words and the button */}
      <section id="kids-open" className={kids.open}>
        <div className={styles.copy}>
          <p className={styles.eyebrow}>For busy parents · Ages 6–10</p>
          <h1 className={styles.headline}>
            The world will pull them in every direction.
            <span className={styles.script}>Raise them to stand firm.</span>
          </h1>
        </div>
        <div className={kids.action}>
          <p>Qur&rsquo;an, Tajweed and Islamic studies, live and one-to-one from home.</p>
          {book}
          <p className={styles.when}>Meet the teacher first, then decide.</p>
        </div>
      </section>

      <Beat>
        <p data-rise className={styles.headline}>
          You want to teach them yourself. <b>The day just runs out.</b>
        </p>
        <p data-rise className={styles.sub}>
          Work, school runs, dinner, bedtime. And the Qur&rsquo;an waits for tomorrow again.
        </p>
        <p data-rise className={styles.next}>
          You can&rsquo;t be beside them every minute. Their faith can.
        </p>
      </Beat>

      <Beat id="story-light">
        <p data-rise dir="rtl" lang="ar" className={styles.arabic}>
          مَا مِنْ مَوْلُودٍ إِلَّا يُولَدُ عَلَى الْفِطْرَةِ
        </p>
        <p data-rise className={styles.quote}>
          &ldquo;No child is born except upon the fitrah.&rdquo;
        </p>
        <p data-rise className={styles.source}>
          The Prophet <span className={kids.salah}>ﷺ</span> · Bukhari &amp; Muslim
        </p>
        <h2 data-rise className={`${styles.headline} ${kids.after}`}>
          The seed is already there.
          <span className={styles.script}>Now help it grow.</span>
        </h2>
      </Beat>

      <section id="curriculum" className={kids.section}>
        <h2 data-rise className={kids.title}>
          What your child will learn
        </h2>
        <ul className={kids.pillars}>
          {pillars.map((p, i) => (
            <li key={p.title}>
              <Reveal delay={(i % 2) * 90} className={kids.pillar}>
                <p.Art />
                <h3>{p.title}</h3>
                <p>{p.text}</p>
              </Reveal>
            </li>
          ))}
        </ul>
      </section>

      <section className={kids.section}>
        <Eyebrow>Every journey starts with one letter</Eyebrow>
        <h2 data-rise className={styles.headline}>
          From <b>Alif</b>
          <span className={styles.script}>to al-Fatihah.</span>
        </h2>
        <ol className={kids.path}>
          {path.map((step) => (
            <li key={step.title}>
              <b>{step.title}</b>
              <span>{step.text}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className={`${kids.section} ${kids.ask}`}>
        <h2 data-rise className={kids.title}>
          Four questions to ask before you choose a teacher
        </h2>
        <dl>
          {questions.map((item) => (
            <Reveal key={item.q} className={kids.question}>
              <dt>{item.q}</dt>
              <dd>{item.a}</dd>
            </Reveal>
          ))}
        </dl>
      </section>

      <div className={styles.details}>{children}</div>

      <section id="kids-close" className={kids.close}>
        <Image src={`${ART}/desk.jpg`} alt="" fill sizes="100vw" />
        <div>
          <h2>{course.ctaHeadline}</h2>
          <ol>
            {course.steps.map((step) => (
              <li key={step.num}>
                <b>{step.title}</b>
                <span>{step.text}</span>
              </li>
            ))}
          </ol>
          <Link href={href}>Book a free demo</Link>
        </div>
      </section>

      <KidsBookBar href={href} />
    </StoryShell>
  );
}
