import type { ReactNode } from "react";
import { Beat, Eyebrow, StoryShell, StoryStart, styles } from "./story-parts";

/** Arbaʿīn an-Nawawī: from too much to learn to forty places to start. */
export function ArbaeenStory({ courseTitle, children }: { courseTitle: string; children: ReactNode }) {
  return (
    <StoryShell name="arbaeen">
      {/* the problem */}
      <Beat>
        <Eyebrow>Sound familiar?</Eyebrow>
        <h1 data-rise className={styles.headline}>
          &ldquo;There&rsquo;s so much to learn. Where do I even
          <span className={styles.script}>start?&rdquo;</span>
        </h1>
        <p data-rise className={styles.sub}>
          Thousands of hadith. Shelves of books. So you save it for later.
        </p>
      </Beat>

      <Beat>
        <p data-rise className={styles.headline}>
          You don&rsquo;t need everything today. You need the{" "}<b>right forty</b>.
        </p>
        <p data-rise className={styles.sub}>
          Imam an-Nawawi gathered hadith that are each a great foundation of the religion.
        </p>
        <p data-rise className={styles.next}>
          It begins with one line
        </p>
      </Beat>

      {/* the solution */}
      <Beat id="story-light">
        <Eyebrow>Hadith one</Eyebrow>
        <h2 data-rise className={styles.headline}>
          Actions are only by
          <span className={styles.script}>intentions.</span>
        </h2>
        <p data-rise dir="rtl" lang="ar" className={styles.arabic}>
          إنما الأعمال بالنيات
        </p>
        <p data-rise className={styles.source}>
          The Prophet ﷺ · Sahih al-Bukhari &amp; Sahih Muslim
        </p>
      </Beat>

      <Beat>
        <p data-rise className={styles.lead}>
          And one that can <b>change a home</b>:
        </p>
        <p data-rise dir="rtl" lang="ar" className={styles.arabic}>
          لا يؤمن أحدكم حتى يحب لأخيه ما يحب لنفسه
        </p>
        <p data-rise className={styles.quote}>
          &ldquo;None of you truly believes until he loves for his brother what he loves for himself.&rdquo;
        </p>
        <p data-rise className={styles.source}>
          Sahih al-Bukhari &amp; Sahih Muslim
        </p>
        <p data-rise className={styles.next}>
          Learn them with their meanings
        </p>
      </Beat>

      {/* the course */}
      <StoryStart
        eyebrow="Your starting point"
        headline={
          <>
            Start with
            <span className={styles.script}>forty.</span>
          </>
        }
        sub={
          <>
            Arba&lsquo;een an-Nawawi explained hadith by hadith,{" "}<strong>taught by Haider bin Farooq.</strong>
          </>
        }
        banner={{ src: "/assets/courses/free-arbaeen.png", alt: "Arba'een an-Nawawi", width: 1600, height: 900 }}
        points={[
          <><b>Intentions</b>{" "}&amp; sincerity</>,
          <>Islam, Iman{" "}<b>&amp; Ihsan</b></>,
          <><b>Manners</b>{" "}for daily life</>,
        ]}
        closing={
          <>
            Stop putting it off. <b>Start with one.</b>
          </>
        }
        badge=""
        courseTitle={courseTitle}
        when="Watch anytime, at your own pace"
      />

      {/* the rest of the course details, over the same scene */}
      <div className={styles.details}>{children}</div>
    </StoryShell>
  );
}
